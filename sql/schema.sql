-- =============================================================================
-- QUICK-COMMERCE PRODUCT & INVENTORY ANALYTICS PLATFORM
-- File: sql/schema.sql
-- Platform: FlashMart 10-Minute Hyperlocal Quick Commerce
-- Description: DDL, Schema Definition, Null Audits, Data Hygiene & Normalization
-- =============================================================================

DROP TABLE IF EXISTS flashmart CASCADE;

CREATE TABLE flashmart (
    sku_id SERIAL PRIMARY KEY,
    category VARCHAR(120) NOT NULL,
    name VARCHAR(200) NOT NULL,
    mrp NUMERIC(10,2) NOT NULL CHECK (mrp >= 0),
    discountPercent NUMERIC(5,2) DEFAULT 0.00 CHECK (discountPercent >= 0 AND discountPercent <= 100),
    availableQuantity INTEGER NOT NULL CHECK (availableQuantity >= 0),
    discountedSellingPrice NUMERIC(10,2) NOT NULL CHECK (discountedSellingPrice >= 0),
    weightInGms INTEGER CHECK (weightInGms > 0),
    outOfStock BOOLEAN NOT NULL DEFAULT FALSE,
    quantity INTEGER NOT NULL DEFAULT 0,
    daily_demand_units INTEGER DEFAULT 10,
    customer_rating NUMERIC(3,2) DEFAULT 4.0
);

-- Indexing for Query Optimization
CREATE INDEX idx_flashmart_category ON flashmart(category);
CREATE INDEX idx_flashmart_out_of_stock ON flashmart(outOfStock);
CREATE INDEX idx_flashmart_mrp ON flashmart(mrp);

-- DATA CLEANING & AUDIT CHECKS

-- 1. Identify and remove zero/invalid price anomalies
DELETE FROM flashmart
WHERE mrp <= 0 OR discountedSellingPrice <= 0;

-- 2. Data Hygiene: Ensure consistency between outOfStock status and availableQuantity
UPDATE flashmart
SET outOfStock = TRUE
WHERE availableQuantity = 0;

UPDATE flashmart
SET outOfStock = FALSE
WHERE availableQuantity > 0;
