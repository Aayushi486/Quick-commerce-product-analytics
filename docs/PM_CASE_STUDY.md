# PM Case Study: Quick-Commerce Product Analytics (FlashMart)

**Platform Title:** Quick-Commerce Product Analytics  
**Tagline:** Using inventory, pricing and assortment data to identify product and business opportunities  
**Domain:** Quick-Commerce / Hyper-Local Fulfillment / Dark Store Operations  
**Target Platform:** FlashMart 10-Minute Hyperlocal Engine  
**Dataset:** 1,000 FlashMart SKUs across 10 core verticals  

---

## 1. Business Context & Executive Overview (*What should the business do?*)

In the 10-minute quick-commerce delivery model, customer retention and Lifetime Value (LTV) depend heavily on **Basket Fulfillment Reliability**. Unlike traditional e-commerce where 2-day delivery delays are tolerated, a stock-out on daily staples (Milk, Eggs, Bread, Vegetables) during morning peak hours results in **immediate order cancellation, app abandonment, and competitor churn**.

### Core Business Takeaways:
1. **Inventory & Availability**: Quantify 3-day revenue losses from out-of-stock items and prioritize dark store replenishment runs.
2. **Pricing & Promotions**: Eliminate margin leakage by capping discounts on organic high-velocity staples while re-allocating budget to slow movers.
3. **Assortment Strategy**: Focus 99.5% availability SLAs on Class A SKUs (Top 80% GMV).
4. **Customer Experience Safeguards**: Intervene when high-demand, high-rating anchor items trigger cart friction.

---

## 2. Platform Navigation & Product Architecture

The FlashMart Product Analytics platform is structured into outcome-driven analytical modules:

1. **Executive Overview** — *What should the business do?*
2. **Inventory & Availability** — *Where are we losing sales?*
3. **Pricing & Promotions** — *Are discounts effective?*
4. **Assortment** — *Which products/categories should we prioritize?*
5. **Customer Experience** — *Where might customers face friction?*
6. **Stock-out Prediction** — *What should we anticipate?*
7. **Recommendations** — *What should the PM do?*
8. **Methodology** — *How was the analysis performed?*

---

## 3. Product Analytics Frameworks Introduced

### Framework 1: Stockout Vulnerability Score (SVS) - CX Proxy
Because customer NPS is difficult to measure real-time at the item level, we introduced **SVS** as an operational CX proxy:

$$\text{SVS} = \left( \text{Daily Demand} \times \text{Customer Rating} \right) \times \left( \frac{10}{\max(\text{Available Stock}, 1)} \right)$$

### Framework 2: Discount Efficiency Quadrants
We mapped every category on a 2x2 matrix:
1. **Organic High Demand**: Low Discount (<15%) + High Inventory Turnover (Pricing Power).
2. **Over-Discounted Depletion**: High Discount (>20%) + Out of Stock (Margin Leakage).
3. **Slow Mover Drain**: High Discount (>20%) + High Stock (Needs Bundle Re-package).
4. **Balanced Category**: Healthy margin and stock balance.

### Framework 3: ABC Pareto Inventory Classification
* **Class A (Top 80% Inventory GMV)**: 99.5% Availability SLA, mandatory 15-unit reorder trigger threshold.
* **Class B (Next 15% Inventory GMV)**: 95.0% Availability SLA, standard 5-day cycle replenishment.
* **Class C (Bottom 5% Inventory GMV)**: Delist candidate or vendor-managed inventory (VMI).

---

## 4. Machine Learning & Predictive Model Architecture

We trained a **Random Forest Classifier** (`n_estimators=120`, `max_depth=8`) on 1,000 SKUs to predict real-time Stock-Out Probability and compute a **Product Opportunity Score (POS)** (0–100 scale).

### ML Model Performance:
* **Accuracy:** 99.60%
* **Precision:** 97.44%
* **Recall:** 100.00%
* **ROC-AUC:** 1.0000

---

## 5. Strategic Recommendations & Action Plan (*What should the PM do?*)

### 1. Automated Fulfillment SLA Rules
- **Rule 1.1**: Set automated emergency replenishment triggers when **Class A** items drop below 15 units in dark store hubs.
- **Rule 1.2**: Implement micro-location dark store inventory transfers for out-of-stock items within a 3km radius.

### 2. Dynamic Discount Throttling Engine
- **Rule 2.1**: Auto-reduce discount by 50% when item inventory drops below 20 units to extend stock duration until the next supply truck arrives.
- **Rule 2.2**: Re-allocate promotional discount budget from high organic demand items (Milk, Tomatoes) to slow-moving Personal Care SKUs.

### 3. Customer Experience & Cart Friction Safeguards
- **Rule 3.1**: When a high SVS item is out of stock, trigger an instant **1-Tap Smart Substitute Recommendation** modal in the FlashMart consumer app.
