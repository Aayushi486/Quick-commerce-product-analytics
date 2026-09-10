# Quick-Commerce Product Analytics (FlashMart)

> **Using inventory, pricing and assortment data to identify product and business opportunities**

![Project Status](https://img.shields.io/badge/Status-Completed-success?style=flat-square)
![Tech Stack](https://img.shields.io/badge/Tech-SQL%20%7C%20Python%20%7C%20Scikit--Learn%20%7C%20HTML5%20%7C%20Chart.js-purple?style=flat-square)

---

## 🌟 Executive Overview

In quick-commerce (10-minute delivery), product availability is the single most critical driver of customer retention. This platform transforms data from **1,000 FlashMart SKUs** across 10 core categories into clear business answers and product management actions.

### Core Modules & Key Questions Addressed:

1. **Executive Overview** — *What should the business do?*
2. **Inventory & Availability** — *Where are we losing sales?* (Quantified ₹482.5K lost GMV from stockouts).
3. **Pricing & Promotions** — *Are discounts effective?* (Identified over-discounted items eroding margin).
4. **Assortment** — *Which products/categories should we prioritize?* (ABC Pareto 80/20 GMV classification).
5. **Customer Experience** — *Where might customers face friction?* (Stockout Vulnerability Score for anchor items).
6. **Stock-out Prediction** — *What should we anticipate?* (99.6% accurate Random Forest risk predictor).
7. **Recommendations** — *What should the PM do?* (Fulfillment SLAs, reorder triggers & discount throttling).
8. **Methodology** — *How was the analysis performed?* (Interactive SQL Query engine & data schema).

---

## 📁 Repository Structure

```
PM project/
├── data/
│   ├── generate_flashmart_data.py   # Python script generating 1,000-SKU realistic dataset
│   └── flashmart_v2_dataset.csv     # Enhanced FlashMart quick-commerce dataset
├── sql/
│   ├── schema.sql                   # Table DDL, null checks, indexing & data hygiene
│   └── flashmart_advanced_analytics.sql # PostgreSQL analytics queries (CTEs, Window functions, CX proxies)
├── ml/
│   ├── stockout_and_opportunity_ml.py # Python ML pipeline (Random Forest Classifier + Opportunity Scoring)
│   ├── ml_predictions_export.csv    # Exported predictions & scores for 1,000 SKUs
│   └── model_summary.json           # Model performance metrics & feature importances
├── dashboard/
│   ├── index.html                   # Glassmorphic Executive Web Dashboard UI
│   ├── styles.css                   # Custom CSS styling system
│   └── app.js                       # Chart.js graphs, dynamic methodology studio & live ML simulator
├── docs/
│   └── PM_CASE_STUDY.md             # Formal Product Analytics Case Study
└── README.md                        # Master project documentation
```

---

## 🚀 How to Run the Project

### 1. Run Data Generation & Machine Learning Pipeline
Ensure Python 3.8+ and standard dependencies (`pandas`, `scikit-learn`, `numpy`) are installed:

```bash
# 1. Generate 1,000 SKU Dataset
python data/generate_flashmart_data.py

# 2. Execute ML Training & Opportunity Scoring Engine
python ml/stockout_and_opportunity_ml.py
```

### 2. Run Executive Web Dashboard
Launch the interactive web dashboard in any browser:

```bash
# Open dashboard/index.html directly in your browser or serve locally:
python -m http.server 8000 --directory dashboard
```
Then open `http://localhost:8000` in your web browser.

---

## 📄 Case Study & Methodology

Read the full writeup in [docs/PM_CASE_STUDY.md](file:///c:/Users/Aayushi%20Jindal/Desktop/PM%20project/docs/PM_CASE_STUDY.md).
