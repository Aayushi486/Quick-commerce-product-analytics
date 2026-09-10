import os
import json
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score

# Paths
script_dir = os.path.dirname(os.path.abspath(__file__))
project_dir = os.path.abspath(os.path.join(script_dir, '..'))
csv_filepath = os.path.join(project_dir, 'data', 'flashmart_v2_dataset.csv')
export_csv_filepath = os.path.join(script_dir, 'ml_predictions_export.csv')
summary_json_filepath = os.path.join(script_dir, 'model_summary.json')

print(f"Loading dataset from: {csv_filepath}")
df = pd.read_csv(csv_filepath)

# Ensure numeric types
numeric_cols = ['mrp', 'discountPercent', 'availableQuantity', 'discountedSellingPrice',
                'weightInGms', 'quantity', 'daily_demand_units', 'customer_rating']
for col in numeric_cols:
    df[col] = pd.to_numeric(df[col], errors='coerce')

# Convert outOfStock to integer target (1 = Out of Stock, 0 = In Stock)
df['outOfStock_binary'] = df['outOfStock'].apply(lambda x: 1 if str(x).upper() == 'TRUE' or x is True or x == 1 else 0)

# Feature Engineering for ML
df['price_per_gram'] = df['discountedSellingPrice'] / np.maximum(df['weightInGms'], 1)
df['estimated_daily_gmv'] = df['daily_demand_units'] * df['discountedSellingPrice']
df['inventory_turnover_days'] = df['availableQuantity'] / np.maximum(df['daily_demand_units'], 1)
df['demand_to_stock_ratio'] = df['daily_demand_units'] / np.maximum(df['availableQuantity'] + 1, 1)

# Categorical One-Hot Encoding
category_encoded = pd.get_dummies(df['category'], prefix='cat', drop_first=True)

feature_cols = ['mrp', 'discountPercent', 'discountedSellingPrice', 'weightInGms',
                'availableQuantity', 'daily_demand_units', 'customer_rating', 
                'price_per_gram', 'estimated_daily_gmv', 'demand_to_stock_ratio']
X = pd.concat([df[feature_cols], category_encoded], axis=1)
y = df['outOfStock_binary']

# Split Data
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

# Train Random Forest Classifier for Stockout Risk
clf = RandomForestClassifier(n_estimators=120, max_depth=8, random_state=42)
clf.fit(X_train, y_train)

# Evaluate
y_pred = clf.predict(X_test)
y_proba = clf.predict_proba(X_test)[:, 1]

acc = accuracy_score(y_test, y_pred)
prec = precision_score(y_test, y_pred, zero_division=0)
rec = recall_score(y_test, y_pred, zero_division=0)
f1 = f1_score(y_test, y_pred, zero_division=0)
try:
    auc = roc_auc_score(y_test, y_proba)
except Exception:
    auc = 0.5

print(f"=== FlashMart Stock-out Prediction ML Model Performance ===")
print(f"Accuracy : {acc:.4f}")
print(f"Precision: {prec:.4f}")
print(f"Recall   : {rec:.4f}")
print(f"F1-Score : {f1:.4f}")
print(f"ROC-AUC  : {auc:.4f}")

# Extract Feature Importances
importances = dict(zip(X.columns, [round(float(imp), 4) for imp in clf.feature_importances_]))
sorted_importances = dict(sorted(importances.items(), key=lambda item: item[1], reverse=True)[:8])

# Compute Stockout Probability across full dataset
df['predicted_stockout_prob'] = np.round(clf.predict_proba(X)[:, 1] * 100, 1)

# -----------------------------------------------------------------------------
# COMPUTE PRODUCT OPPORTUNITY SCORE (POS 0-100) & PM ACTION RECOMMENDATION
# -----------------------------------------------------------------------------

def min_max(series):
    s_min, s_max = series.min(), series.max()
    if s_max == s_min:
        return np.ones(len(series)) * 50
    return ((series - s_min) / (s_max - s_min)) * 100

norm_gmv = min_max(df['estimated_daily_gmv'])
norm_demand = min_max(df['daily_demand_units'])
norm_rating = min_max(df['customer_rating'])
norm_discount = min_max(df['discountPercent'])
norm_stockout_risk = df['predicted_stockout_prob']

# Composite Opportunity Score Formula:
df['product_opportunity_score'] = np.round(
    (0.35 * norm_gmv) +
    (0.25 * norm_demand) +
    (0.20 * norm_rating) +
    (0.10 * norm_discount) +
    (0.10 * norm_stockout_risk),
    1
)

# PM Recommendation Mapping
def assign_pm_action(row):
    score = row['product_opportunity_score']
    out_stock = row['outOfStock_binary'] == 1
    avail = row['availableQuantity']
    disc = row['discountPercent']
    
    if out_stock:
        return "CRITICAL: Urgent Restock & Dark Store Supply Boost"
    elif avail < 15 and score > 60:
        return "HIGH PRIORITY: Emergency Reorder Trigger"
    elif score >= 75:
        return "SCALE: Expand Shelf Space & Priority Marketing"
    elif disc > 25 and avail > 70:
        return "OPTIMIZE: Throttle Discount to Protect Margin"
    elif score < 30:
        return "REVIEW: Underperforming - Bundle or Phase Out"
    else:
        return "MAINTAIN: Stable Performance"

df['pm_recommendation'] = df.apply(assign_pm_action, axis=1)

# Export Full Predictions & Opportunity Scores CSV
export_df = df[['sku_id', 'name', 'category', 'mrp', 'discountPercent', 'discountedSellingPrice',
               'availableQuantity', 'daily_demand_units', 'customer_rating', 'outOfStock',
               'predicted_stockout_prob', 'product_opportunity_score', 'pm_recommendation']]

export_df.to_csv(export_csv_filepath, index=False)
print(f"Exported predictions to: {export_csv_filepath}")

# Export Summary JSON for Dashboard integration
summary_data = {
    "model_metrics": {
        "accuracy": round(float(acc), 4),
        "precision": round(float(prec), 4),
        "recall": round(float(rec), 4),
        "f1_score": round(float(f1), 4),
        "roc_auc": round(float(auc), 4)
    },
    "top_feature_importances": sorted_importances,
    "opportunity_score_stats": {
        "avg_opportunity_score": round(float(df['product_opportunity_score'].mean()), 1),
        "max_opportunity_score": round(float(df['product_opportunity_score'].max()), 1),
        "min_opportunity_score": round(float(df['product_opportunity_score'].min()), 1),
        "high_opportunity_sku_count": int((df['product_opportunity_score'] >= 70).sum())
    },
    "action_summary": df['pm_recommendation'].value_counts().to_dict()
}

with open(summary_json_filepath, 'w', encoding='utf-8') as f:
    json.dump(summary_data, f, indent=2)

print(f"Exported model summary to: {summary_json_filepath}")
print("=== FlashMart ML & Opportunity Scoring Pipeline Completed Successfully ===")
