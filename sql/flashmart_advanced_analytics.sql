-- =============================================================================
-- QUICK-COMMERCE PRODUCT & INVENTORY ANALYTICS PLATFORM
-- File: sql/flashmart_advanced_analytics.sql
-- Platform: FlashMart (10-Minute Hyperlocal Delivery)
-- Target Role: Product Manager (Fulfillment, Inventory & Merchandising Analytics)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- SECTION 1: INVENTORY HEALTH & REVENUE-AT-RISK ANALYSIS
-- -----------------------------------------------------------------------------

-- Q1. Category Stock-out Rate & Quantified Lost Revenue Potential (PM KPI)
-- PM Context: Quantifies total GMV lost per category due to unavailable inventory,
-- helping Dark Store Operations prioritize replenishment runs.
WITH CategoryMetrics AS (
    SELECT 
        category,
        COUNT(sku_id) AS total_skus,
        SUM(CASE WHEN outOfStock = TRUE THEN 1 ELSE 0 END) AS out_of_stock_skus,
        SUM(availableQuantity) AS total_available_stock,
        SUM(availableQuantity * discountedSellingPrice) AS active_inventory_value,
        -- Lost Revenue Proxy: Daily demand * selling price * 3-day stockout duration window
        SUM(CASE WHEN outOfStock = TRUE THEN daily_demand_units * discountedSellingPrice * 3 ELSE 0 END) AS estimated_lost_revenue_3d
    FROM flashmart
    GROUP BY category
)
SELECT 
    category,
    total_skus,
    out_of_stock_skus,
    ROUND((out_of_stock_skus::NUMERIC / total_skus) * 100, 2) AS stockout_rate_percent,
    active_inventory_value,
    ROUND(estimated_lost_revenue_3d, 2) AS estimated_lost_revenue_3d,
    DENSE_RANK() OVER (ORDER BY estimated_lost_revenue_3d DESC) AS revenue_loss_rank
FROM CategoryMetrics
ORDER BY estimated_lost_revenue_3d DESC;

-- Q2. High MRP Anchor Products Out of Stock (High Revenue / Customer Impact)
-- PM Context: High MRP out-of-stock items have high ticket size impact and cause cart abandonment.
SELECT 
    sku_id,
    name,
    category,
    mrp,
    discountedSellingPrice,
    daily_demand_units,
    ROUND(daily_demand_units * discountedSellingPrice, 2) AS daily_revenue_at_risk
FROM flashmart
WHERE outOfStock = TRUE AND mrp >= 300
ORDER BY daily_revenue_at_risk DESC;


-- -----------------------------------------------------------------------------
-- SECTION 2: PRICING & DISCOUNT OPTIMIZATION ANALYTICS
-- -----------------------------------------------------------------------------

-- Q3. Discount Efficiency & Margin Erosion Quadrant Analysis
-- PM Context: Evaluates whether aggressive discounts (>20%) are driving inventory velocity
-- or simply eroding gross margin on fast-moving staples.
SELECT 
    category,
    COUNT(sku_id) AS total_products,
    ROUND(AVG(mrp), 2) AS avg_mrp,
    ROUND(AVG(discountPercent), 2) AS avg_discount_percent,
    ROUND(AVG(discountedSellingPrice), 2) AS avg_selling_price,
    SUM(CASE WHEN discountPercent > 20 THEN 1 ELSE 0 END) AS heavily_discounted_skus,
    CASE 
        WHEN AVG(discountPercent) > 20 AND AVG(availableQuantity) < 30 THEN 'High Discount - Stock Depleted (Over-Discounted)'
        WHEN AVG(discountPercent) > 20 AND AVG(availableQuantity) >= 30 THEN 'High Discount - Slow Mover (Margin Drain Risk)'
        WHEN AVG(discountPercent) <= 20 AND AVG(availableQuantity) < 30 THEN 'Organic High Demand (Pricing Power Opportunity)'
        ELSE 'Balanced Category'
    END AS discount_efficiency_label
FROM flashmart
GROUP BY category
ORDER BY avg_discount_percent DESC;

-- Q4. Price per Gram/Unit Competitiveness Ranking (Value-for-Money Index)
-- PM Context: Identifies pack sizes offering best value to customers to drive bundle recommendations.
SELECT 
    category,
    name,
    weightInGms,
    discountedSellingPrice,
    ROUND((discountedSellingPrice / NULLIF(weightInGms, 0)) * 100, 2) AS price_per_100g,
    NTILE(4) OVER (PARTITION BY category ORDER BY (discountedSellingPrice / NULLIF(weightInGms, 0)) ASC) AS value_quartile
FROM flashmart
WHERE weightInGms > 0
ORDER BY category, price_per_100g ASC;


-- -----------------------------------------------------------------------------
-- SECTION 3: PRODUCT ASSORTMENT STRATEGY (ABC PARETO ANALYSIS)
-- -----------------------------------------------------------------------------

-- Q5. ABC Inventory Classification (80/20 Rule based on GMV)
-- PM Context: Class A items (Top 80% revenue value) require 99%+ availability SLAs in 10-min delivery.
WITH InventoryGMV AS (
    SELECT 
        sku_id,
        name,
        category,
        availableQuantity,
        discountedSellingPrice,
        (availableQuantity * discountedSellingPrice) AS item_inventory_value,
        SUM(availableQuantity * discountedSellingPrice) OVER () AS total_catalog_gmv
    FROM flashmart
),
CumulativeGMV AS (
    SELECT 
        sku_id,
        name,
        category,
        item_inventory_value,
        SUM(item_inventory_value) OVER (ORDER BY item_inventory_value DESC) AS cumulative_gmv,
        total_catalog_gmv
    FROM InventoryGMV
)
SELECT 
    sku_id,
    name,
    category,
    item_inventory_value,
    ROUND((cumulative_gmv / total_catalog_gmv) * 100, 2) AS cumulative_gmv_percent,
    CASE 
        WHEN (cumulative_gmv / total_catalog_gmv) <= 0.80 THEN 'Class A (Top 80% GMV - Critical SLA)'
        WHEN (cumulative_gmv / total_catalog_gmv) <= 0.95 THEN 'Class B (Next 15% GMV - Standard Replenish)'
        ELSE 'Class C (Bottom 5% GMV - Low Priority / Delist Risk)'
    END AS abc_inventory_class
FROM CumulativeGMV
ORDER BY item_inventory_value DESC;


-- -----------------------------------------------------------------------------
-- SECTION 4: CUSTOMER EXPERIENCE (CX) PROXIES & FRICTION METRICS
-- -----------------------------------------------------------------------------

-- Q6. Stockout Vulnerability Score (SVS) - CX Impact Proxy
-- PM Context: Proxy metric scoring customer friction based on high demand, high rating, and stock availability.
SELECT 
    sku_id,
    name,
    category,
    customer_rating,
    daily_demand_units,
    availableQuantity,
    outOfStock,
    ROUND(
        (daily_demand_units * customer_rating * (10.0 / GREATEST(availableQuantity, 1))), 
        2
    ) AS stockout_vulnerability_score,
    CASE 
        WHEN outOfStock = TRUE AND customer_rating >= 4.5 THEN 'Critical CX Friction (High Rated Out of Stock)'
        WHEN availableQuantity < 10 AND daily_demand_units > 50 THEN 'Imminent Stockout Risk'
        ELSE 'Healthy Supply'
    END AS cx_action_flag
FROM flashmart
ORDER BY stockout_vulnerability_score DESC
LIMIT 20;

-- Q7. Essential Basket Category Availability (Staples & Fresh CX Health Index)
-- PM Context: Tracks stock availability in high-frequency repeat purchase categories (Dairy, Produce, Staples).
SELECT 
    category,
    COUNT(sku_id) AS total_skus,
    SUM(CASE WHEN outOfStock = FALSE THEN 1 ELSE 0 END) AS in_stock_skus,
    ROUND((SUM(CASE WHEN outOfStock = FALSE THEN 1 ELSE 0 END)::NUMERIC / COUNT(sku_id)) * 100, 2) AS basket_availability_index
FROM flashmart
WHERE category IN ('Dairy, Bread & Eggs', 'Fruits & Vegetables', 'Home & Kitchen', 'Instant & Frozen Food')
GROUP BY category
ORDER BY basket_availability_index ASC;


-- -----------------------------------------------------------------------------
-- SECTION 5: SKU PRIORITIZATION MATRIX FOR REPLENISHMENT
-- -----------------------------------------------------------------------------

-- Q8. Comprehensive Product Opportunity & Replenishment Priority Matrix
-- PM Context: Actionable ranking for procurement teams combining inventory turnover, demand, and margin.
SELECT 
    sku_id,
    name,
    category,
    mrp,
    discountPercent,
    discountedSellingPrice,
    availableQuantity,
    daily_demand_units,
    ROUND(
        (daily_demand_units * discountedSellingPrice) * 
        (1.0 + (discountPercent / 100.0)) * 
        (CASE WHEN availableQuantity < 15 THEN 1.5 ELSE 1.0 END), 
        2
    ) AS priority_score,
    CASE 
        WHEN availableQuantity = 0 THEN 'URGENT: Stockout Replenish'
        WHEN availableQuantity < 15 THEN 'HIGH: Reorder Trigger Threshold'
        WHEN availableQuantity > 100 AND discountPercent > 20 THEN 'ACTION: Reduce Discount to Protect Margin'
        ELSE 'STABLE: Maintain Current Strategy'
    END AS pm_recommendation
FROM flashmart
ORDER BY priority_score DESC
LIMIT 25;
