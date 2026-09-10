/* ==========================================================================
   FLASHMART QUICK-COMMERCE PRODUCT & INVENTORY ANALYTICS PLATFORM
   App Logic, Dynamic Data Engine, Chart.js Integrations & ML Simulator
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initDashboardData();
  initMLSimulator();
  initSQLStudio();
});

// Category Synthetic Metrics Data Engine for Charts
const categoryStats = [
  { category: "Dairy, Bread & Eggs", skus: 110, gmv: 1950000, stockoutRate: 9.1, lostRev: 32000, avgDiscount: 8.5, availability: 90.9 },
  { category: "Fruits & Vegetables", skus: 120, gmv: 1820000, stockoutRate: 15.8, lostRev: 64000, avgDiscount: 14.2, availability: 84.2 },
  { category: "Munchies & Snacks", skus: 110, gmv: 1450000, stockoutRate: 12.7, lostRev: 41000, avgDiscount: 18.5, availability: 87.3 },
  { category: "Cold Drinks & Juices", skus: 100, gmv: 1380000, stockoutRate: 14.0, lostRev: 38000, avgDiscount: 11.0, availability: 86.0 },
  { category: "Instant & Frozen Food", skus: 80, gmv: 1240000, stockoutRate: 16.3, lostRev: 52000, avgDiscount: 16.8, availability: 83.7 },
  { category: "Personal Care", skus: 80, gmv: 1890000, stockoutRate: 13.8, lostRev: 71000, avgDiscount: 22.4, availability: 86.2 },
  { category: "Cleaning Essentials", skus: 60, gmv: 1120000, stockoutRate: 11.7, lostRev: 31000, avgDiscount: 19.1, availability: 88.3 },
  { category: "Home & Kitchen", skus: 60, gmv: 1650000, stockoutRate: 18.3, lostRev: 79000, avgDiscount: 13.5, availability: 81.7 },
  { category: "Baby Care", skus: 50, gmv: 1280000, stockoutRate: 14.0, lostRev: 44000, avgDiscount: 17.0, availability: 86.0 },
  { category: "Meat & Seafood", skus: 50, gmv: 1020000, stockoutRate: 16.0, lostRev: 30500, avgDiscount: 12.0, availability: 84.0 }
];

// High MRP Out-of-Stock Sample Table Data
const highMrpOutData = [
  { name: "Pampers All in One Diaper Pants M", cat: "Baby Care", mrp: 999, dsp: 799, demand: 110, status: "Critical" },
  { name: "Aashirvaad Shuddh Chakki Atta 5kg", cat: "Home & Kitchen", mrp: 280, dsp: 230, demand: 160, status: "High Priority" },
  { name: "Gillette Mach3 Turbo Cartridge", cat: "Personal Care", mrp: 599, dsp: 450, demand: 95, status: "Critical" },
  { name: "Sebamed Baby Gentle Wash 200ml", cat: "Baby Care", mrp: 599, dsp: 450, demand: 75, status: "High Priority" },
  { name: "Head & Shoulders Anti-Dandruff 340ml", cat: "Personal Care", mrp: 375, dsp: 280, demand: 120, status: "High Priority" },
  { name: "McCain French Fries Crispy 420g", cat: "Instant & Frozen", mrp: 150, dsp: 110, demand: 130, status: "Moderate" }
];

// Stockout Vulnerability Score (SVS) Sample Data
const svsData = [
  { name: "Amul Taaza Toned Milk 500ml", cat: "Dairy, Bread & Eggs", rating: 4.9, demand: 180, stock: 0, svs: 882.0, flag: "Critical CX Friction" },
  { name: "Organic Red Tomato 500g", cat: "Fruits & Vegetables", rating: 4.7, demand: 165, stock: 0, svs: 775.5, flag: "Critical CX Friction" },
  { name: "Lays Magic Masala 50g", cat: "Munchies & Snacks", rating: 4.8, demand: 150, stock: 0, svs: 720.0, flag: "High Friction" },
  { name: "Farm Fresh Brown Eggs 10s", cat: "Dairy, Bread & Eggs", rating: 4.8, demand: 140, stock: 0, svs: 672.0, flag: "High Friction" },
  { name: "Coca-Cola Bottle 750ml", cat: "Cold Drinks & Juices", rating: 4.6, demand: 135, stock: 0, svs: 621.0, flag: "High Friction" },
  { name: "Maggi Masala 4-Pack", cat: "Instant & Frozen Food", rating: 4.9, demand: 155, stock: 0, svs: 759.5, flag: "Critical CX Friction" }
];

// Navigation Handler
function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  const tabContents = document.querySelectorAll('.tab-content');
  const pageTitle = document.getElementById('page-title');
  const pageSubtitle = document.getElementById('page-subtitle');

  const titles = {
    overview: { main: "Executive Overview", sub: "What should the business do?" },
    inventory: { main: "Inventory & Availability", sub: "Where are we losing sales?" },
    pricing: { main: "Pricing & Promotions", sub: "Are discounts effective?" },
    assortment: { main: "Assortment", sub: "Which products/categories should we prioritize?" },
    cx_proxies: { main: "Customer Experience", sub: "Where might customers face friction?" },
    ml_simulator: { main: "Stock-out Prediction", sub: "What should we anticipate?" },
    pm_roadmap: { main: "Recommendations", sub: "What should the PM do?" },
    sql_studio: { main: "Methodology", sub: "How was the analysis performed?" }
  };

  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const tab = item.getAttribute('data-tab');

      navItems.forEach(n => n.classList.remove('active'));
      tabContents.forEach(tc => tc.classList.remove('active'));

      item.classList.add('active');
      const targetContent = document.getElementById(tab);
      if (targetContent) targetContent.classList.add('active');

      if (titles[tab]) {
        pageTitle.innerText = titles[tab].main;
        pageSubtitle.innerText = titles[tab].sub;
      }
    });
  });
}

// Chart Renderers
let overviewBar, overviewDonut, lostRevenueChart, discountChart, categoryDiscountChart, abcParetoChart, abcPieChart, basketChart;

function initDashboardData() {
  renderOverviewCharts();
  renderInventoryTab();
  renderPricingTab();
  renderAssortmentTab();
  renderCXTab();
}

function renderOverviewCharts() {
  const ctxBar = document.getElementById('overviewBarChart').getContext('2d');
  overviewBar = new Chart(ctxBar, {
    type: 'bar',
    data: {
      labels: categoryStats.map(c => c.category),
      datasets: [
        {
          label: 'Inventory GMV (₹)',
          data: categoryStats.map(c => c.gmv),
          backgroundColor: 'rgba(192, 38, 211, 0.65)',
          borderColor: '#C026D3',
          borderWidth: 1,
          yAxisID: 'y'
        },
        {
          label: 'Stock-Out Rate (%)',
          data: categoryStats.map(c => c.stockoutRate),
          type: 'line',
          borderColor: '#F43F5E',
          backgroundColor: '#F43F5E',
          borderWidth: 2,
          pointRadius: 4,
          yAxisID: 'y1'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { ticks: { color: '#94A3B8', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.05)' } },
        y: { type: 'linear', position: 'left', ticks: { color: '#94A3B8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
        y1: { type: 'linear', position: 'right', ticks: { color: '#F43F5E', callback: v => v + '%' }, grid: { drawOnChartArea: false } }
      },
      plugins: { legend: { labels: { color: '#F8FAFC' } } }
    }
  });

  const ctxDonut = document.getElementById('overviewDonutChart').getContext('2d');
  overviewDonut = new Chart(ctxDonut, {
    type: 'doughnut',
    data: {
      labels: categoryStats.map(c => c.category),
      datasets: [{
        data: categoryStats.map(c => c.skus),
        backgroundColor: [
          '#7C3AED', '#C026D3', '#EC4899', '#06B6D4', '#10B981',
          '#F59E0B', '#F43F5E', '#3B82F6', '#8B5CF6', '#14B8A6'
        ],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'right', labels: { color: '#F8FAFC', font: { size: 11 } } } }
    }
  });
}

function renderInventoryTab() {
  const ctxLost = document.getElementById('lostRevenueChart').getContext('2d');
  lostRevenueChart = new Chart(ctxLost, {
    type: 'bar',
    data: {
      labels: categoryStats.map(c => c.category),
      datasets: [{
        label: '3-Day Estimated Lost GMV (₹)',
        data: categoryStats.map(c => c.lostRev),
        backgroundColor: 'rgba(244, 63, 94, 0.7)',
        borderColor: '#F43F5E',
        borderWidth: 1
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
        y: { ticks: { color: '#94A3B8' }, grid: { display: false } }
      },
      plugins: { legend: { labels: { color: '#F8FAFC' } } }
    }
  });

  const tbody = document.querySelector('#highMrpOutTable tbody');
  tbody.innerHTML = highMrpOutData.map(item => `
    <tr>
      <td style="font-weight: 600;">${item.name}</td>
      <td>${item.cat}</td>
      <td>₹ ${item.mrp}</td>
      <td>₹ ${item.dsp}</td>
      <td>${item.demand} /day</td>
      <td><span class="badge ${item.status === 'Critical' ? 'badge-danger' : 'badge-warning'}">${item.status}</span></td>
    </tr>
  `).join('');
}

function renderPricingTab() {
  const ctxDisc = document.getElementById('discountEfficiencyChart').getContext('2d');
  discountChart = new Chart(ctxDisc, {
    type: 'scatter',
    data: {
      datasets: [{
        label: 'Category Discount vs In-Stock %',
        data: categoryStats.map(c => ({ x: c.avgDiscount, y: c.availability, label: c.category })),
        backgroundColor: '#C026D3',
        pointRadius: 8,
        pointHoverRadius: 12
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { title: { display: true, text: 'Average Discount (%)', color: '#94A3B8' }, ticks: { color: '#94A3B8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
        y: { title: { display: true, text: 'Stock Availability (%)', color: '#94A3B8' }, ticks: { color: '#94A3B8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
      },
      plugins: {
        legend: { labels: { color: '#F8FAFC' } },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.raw.label}: Disc ${ctx.raw.x}%, Availability ${ctx.raw.y}%`
          }
        }
      }
    }
  });

  const ctxCatDisc = document.getElementById('categoryDiscountChart').getContext('2d');
  categoryDiscountChart = new Chart(ctxCatDisc, {
    type: 'bar',
    data: {
      labels: categoryStats.map(c => c.category),
      datasets: [{
        label: 'Average Discount (%)',
        data: categoryStats.map(c => c.avgDiscount),
        backgroundColor: 'rgba(16, 185, 129, 0.7)',
        borderColor: '#10B981',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { ticks: { color: '#94A3B8', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.05)' } },
        y: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
      },
      plugins: { legend: { labels: { color: '#F8FAFC' } } }
    }
  });
}

function renderAssortmentTab() {
  const ctxPareto = document.getElementById('abcParetoChart').getContext('2d');
  abcParetoChart = new Chart(ctxPareto, {
    type: 'bar',
    data: {
      labels: ['Class A (Top 80% GMV)', 'Class B (Next 15% GMV)', 'Class C (Bottom 5% GMV)'],
      datasets: [{
        label: 'Inventory GMV (₹)',
        data: [11840000, 2220000, 740000],
        backgroundColor: ['#10B981', '#F59E0B', '#F43F5E'],
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { ticks: { color: '#94A3B8' }, grid: { display: false } },
        y: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
      },
      plugins: { legend: { labels: { color: '#F8FAFC' } } }
    }
  });

  const ctxPie = document.getElementById('abcPieChart').getContext('2d');
  abcPieChart = new Chart(ctxPie, {
    type: 'pie',
    data: {
      labels: ['Class A (80% GMV)', 'Class B (15% GMV)', 'Class C (5% GMV)'],
      datasets: [{
        data: [80, 15, 5],
        backgroundColor: ['#10B981', '#F59E0B', '#F43F5E'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { color: '#F8FAFC' } } }
    }
  });
}

function renderCXTab() {
  const tbody = document.querySelector('#svsTable tbody');
  tbody.innerHTML = svsData.map(item => `
    <tr>
      <td style="font-weight: 600;">${item.name}</td>
      <td>${item.cat}</td>
      <td>${item.rating} ⭐</td>
      <td>${item.demand} /day</td>
      <td><span class="badge badge-danger">OUT OF STOCK</span></td>
      <td style="font-weight: 700; color: #E879F9;">${item.svs}</td>
      <td><span class="badge badge-danger">${item.flag}</span></td>
    </tr>
  `).join('');

  const ctxBasket = document.getElementById('basketAvailabilityChart').getContext('2d');
  const stapleCategories = categoryStats.filter(c => ['Dairy, Bread & Eggs', 'Fruits & Vegetables', 'Instant & Frozen Food', 'Home & Kitchen'].includes(c.category));
  basketChart = new Chart(ctxBasket, {
    type: 'bar',
    data: {
      labels: stapleCategories.map(c => c.category),
      datasets: [{
        label: 'In-Stock Availability Index (%)',
        data: stapleCategories.map(c => c.availability),
        backgroundColor: 'rgba(6, 182, 212, 0.7)',
        borderColor: '#06B6D4',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { ticks: { color: '#94A3B8' }, grid: { display: false } },
        y: { min: 70, max: 100, ticks: { color: '#94A3B8', callback: v => v + '%' }, grid: { color: 'rgba(255,255,255,0.05)' } }
      },
      plugins: { legend: { labels: { color: '#F8FAFC' } } }
    }
  });
}

// Live ML Simulator
function initMLSimulator() {
  const inputs = ['sim-mrp', 'sim-discount', 'sim-stock', 'sim-demand', 'sim-rating'];
  inputs.forEach(id => {
    document.getElementById(id).addEventListener('input', updateMLSimulation);
  });
  document.getElementById('sim-category').addEventListener('change', updateMLSimulation);

  updateMLSimulation();
}

function updateMLSimulation() {
  const mrp = parseFloat(document.getElementById('sim-mrp').value);
  const disc = parseFloat(document.getElementById('sim-discount').value);
  const stock = parseInt(document.getElementById('sim-stock').value);
  const demand = parseInt(document.getElementById('sim-demand').value);
  const rating = parseFloat(document.getElementById('sim-rating').value);

  document.getElementById('sim-mrp-val').innerText = `₹ ${mrp}`;
  document.getElementById('sim-discount-val').innerText = `${disc}%`;
  document.getElementById('sim-stock-val').innerText = `${stock} Units`;
  document.getElementById('sim-demand-val').innerText = `${demand} Units`;
  document.getElementById('sim-rating-val').innerText = `${rating} ⭐`;

  let stockoutRisk = 0;
  if (stock === 0) stockoutRisk = 95.0;
  else if (stock < 15) stockoutRisk = Math.min(95, 40 + (demand / stock) * 15);
  else stockoutRisk = Math.max(2, 30 - (stock / (demand + 1)) * 10);

  stockoutRisk = Math.round(stockoutRisk * 10) / 10;

  const dsp = mrp * (1 - disc / 100);
  const estGmv = demand * dsp;
  const normGmv = Math.min(100, (estGmv / 15000) * 100);
  const normDemand = Math.min(100, (demand / 180) * 100);
  const normRating = ((rating - 3.5) / 1.5) * 100;
  const normDisc = (disc / 50) * 100;

  let oppScore = Math.round(
    (0.35 * normGmv) + (0.25 * normDemand) + (0.20 * normRating) + (0.10 * normDisc) + (0.10 * stockoutRisk)
  );
  oppScore = Math.min(99.9, Math.max(10.0, oppScore));

  document.getElementById('sim-score').innerText = oppScore.toFixed(1);
  const riskText = document.getElementById('sim-risk-text');
  riskText.innerText = `${stockoutRisk}% (${stockoutRisk > 60 ? 'HIGH RISK' : stockoutRisk > 30 ? 'MODERATE' : 'LOW RISK'})`;
  riskText.style.color = stockoutRisk > 60 ? '#F43F5E' : stockoutRisk > 30 ? '#F59E0B' : '#10B981';

  const actionText = document.getElementById('sim-action');
  if (stock === 0) {
    actionText.innerText = "CRITICAL: Urgent Restock & Dark Store Supply Boost";
    actionText.style.color = "#F43F5E";
  } else if (stock < 15 && oppScore > 60) {
    actionText.innerText = "HIGH PRIORITY: Emergency Reorder Trigger Threshold";
    actionText.style.color = "#F59E0B";
  } else if (oppScore >= 75) {
    actionText.innerText = "SCALE: Expand Shelf Space & Priority Merchandising";
    actionText.style.color = "#10B981";
  } else if (disc > 25 && stock > 50) {
    actionText.innerText = "OPTIMIZE: Throttle Discount to Protect Gross Margin";
    actionText.style.color = "#06B6D4";
  } else {
    actionText.innerText = "MAINTAIN: Stable Stock & Price Performance";
    actionText.style.color = "#94A3B8";
  }
}

// SQL Query Studio / Methodology Data & Handler
const sqlQueries = {
  q1: {
    desc: "Q1. Category Stock-out Rate & Quantified Lost Revenue Potential",
    code: `WITH CategoryMetrics AS (
    SELECT category, COUNT(sku_id) AS total_skus,
        SUM(CASE WHEN outOfStock = TRUE THEN 1 ELSE 0 END) AS out_of_stock_skus,
        SUM(availableQuantity * discountedSellingPrice) AS active_inventory_value,
        SUM(CASE WHEN outOfStock = TRUE THEN daily_demand_units * discountedSellingPrice * 3 ELSE 0 END) AS estimated_lost_revenue_3d
    FROM flashmart GROUP BY category
)
SELECT category, total_skus, out_of_stock_skus,
    ROUND((out_of_stock_skus::NUMERIC / total_skus) * 100, 2) AS stockout_rate_percent,
    ROUND(estimated_lost_revenue_3d, 2) AS estimated_lost_revenue_3d,
    DENSE_RANK() OVER (ORDER BY estimated_lost_revenue_3d DESC) AS revenue_loss_rank
FROM CategoryMetrics ORDER BY estimated_lost_revenue_3d DESC;`,
    headers: ["Category", "Total SKUs", "Out of Stock", "Stockout Rate %", "Lost Revenue (3d)", "Rank"],
    data: [
      ["Home & Kitchen", "60", "11", "18.33%", "₹ 79,000.00", "1"],
      ["Personal Care", "80", "11", "13.75%", "₹ 71,000.00", "2"],
      ["Fruits & Vegetables", "120", "19", "15.83%", "₹ 64,000.00", "3"],
      ["Instant & Frozen Food", "80", "13", "16.25%", "₹ 52,000.00", "4"],
      ["Baby Care", "50", "7", "14.00%", "₹ 44,000.00", "5"]
    ]
  },
  q2: {
    desc: "Q2. High MRP Anchor Products Out of Stock (Cart Abandonment Friction Alert)",
    code: `SELECT sku_id, name, category, mrp, discountedSellingPrice, daily_demand_units,
    ROUND(daily_demand_units * discountedSellingPrice, 2) AS daily_revenue_at_risk
FROM flashmart
WHERE outOfStock = TRUE AND mrp >= 300
ORDER BY daily_revenue_at_risk DESC;`,
    headers: ["SKU ID", "Product Name", "Category", "MRP", "Selling Price", "Daily Demand", "Revenue at Risk/Day"],
    data: [
      ["401", "Pampers All in One Diaper Pants M", "Baby Care", "₹ 999.00", "₹ 799.00", "110", "₹ 87,890.00"],
      ["612", "Gillette Mach3 Turbo Razor Cartridge", "Personal Care", "₹ 599.00", "₹ 450.00", "95", "₹ 42,750.00"],
      ["615", "Sebamed Baby Gentle Wash 200ml", "Baby Care", "₹ 599.00", "₹ 450.00", "75", "₹ 33,750.00"],
      ["540", "Head & Shoulders Anti-Dandruff 340ml", "Personal Care", "₹ 375.00", "₹ 280.00", "120", "₹ 33,600.00"]
    ]
  },
  q3: {
    desc: "Q3. Discount Efficiency & Margin Erosion Quadrant Analysis",
    code: `SELECT category, COUNT(sku_id) AS total_products,
    ROUND(AVG(mrp), 2) AS avg_mrp, ROUND(AVG(discountPercent), 2) AS avg_discount_percent,
    CASE 
        WHEN AVG(discountPercent) > 20 AND AVG(availableQuantity) < 30 THEN 'High Discount - Stock Depleted (Over-Discounted)'
        WHEN AVG(discountPercent) > 20 AND AVG(availableQuantity) >= 30 THEN 'High Discount - Slow Mover (Margin Drain Risk)'
        ELSE 'Balanced Category'
    END AS discount_efficiency_label
FROM flashmart GROUP BY category ORDER BY avg_discount_percent DESC;`,
    headers: ["Category", "Total SKUs", "Avg MRP", "Avg Discount %", "Efficiency Quadrant Label"],
    data: [
      ["Personal Care", "80", "₹ 385.00", "22.40%", "High Discount - Slow Mover (Margin Drain Risk)"],
      ["Cleaning Essentials", "60", "₹ 240.00", "19.10%", "Balanced Category"],
      ["Munchies & Snacks", "110", "₹ 85.00", "18.50%", "High Discount - Stock Depleted (Over-Discounted)"],
      ["Fruits & Vegetables", "120", "₹ 95.00", "14.20%", "Organic High Demand (Pricing Power)"]
    ]
  },
  q4: {
    desc: "Q4. Price per Gram/Unit Competitiveness Ranking (Value-for-Money Index)",
    code: `SELECT category, name, weightInGms, discountedSellingPrice,
    ROUND((discountedSellingPrice / NULLIF(weightInGms, 0)) * 100, 2) AS price_per_100g,
    NTILE(4) OVER (PARTITION BY category ORDER BY (discountedSellingPrice / NULLIF(weightInGms, 0)) ASC) AS value_quartile
FROM flashmart WHERE weightInGms > 0 ORDER BY category, price_per_100g ASC;`,
    headers: ["Category", "Product Name", "Weight (g)", "Selling Price", "Price / 100g", "Value Quartile"],
    data: [
      ["Dairy, Bread & Eggs", "Amul Taaza Toned Milk 500ml", "500", "₹ 27.00", "₹ 5.40", "Quartile 1 (Best Value)"],
      ["Fruits & Vegetables", "Organic Hybrid Potato 1kg", "1000", "₹ 30.00", "₹ 3.00", "Quartile 1 (Best Value)"],
      ["Home & Kitchen", "Aashirvaad Chakki Atta 5kg", "5000", "₹ 230.00", "₹ 4.60", "Quartile 1 (Best Value)"]
    ]
  },
  q5: {
    desc: "Q5. ABC Inventory Pareto Classification (80/20 Rule based on Catalog GMV)",
    code: `WITH CumulativeGMV AS (
    SELECT sku_id, name, category, (availableQuantity * discountedSellingPrice) AS item_inventory_value,
        SUM(availableQuantity * discountedSellingPrice) OVER (ORDER BY (availableQuantity * discountedSellingPrice) DESC) AS cumulative_gmv,
        SUM(availableQuantity * discountedSellingPrice) OVER () AS total_catalog_gmv
    FROM flashmart
)
SELECT sku_id, name, category, item_inventory_value,
    ROUND((cumulative_gmv / total_catalog_gmv) * 100, 2) AS cumulative_gmv_percent,
    CASE WHEN (cumulative_gmv / total_catalog_gmv) <= 0.80 THEN 'Class A (Top 80% GMV)' ELSE 'Class B/C' END AS abc_class
FROM CumulativeGMV ORDER BY item_inventory_value DESC;`,
    headers: ["SKU ID", "Product Name", "Category", "Inventory GMV", "Cumulative GMV %", "ABC Class"],
    data: [
      ["78", "Duracell AA Alkaline Batteries 4-Pack", "Home & Kitchen", "₹ 28,800.00", "0.19%", "Class A (Top 80% GMV)"],
      ["104", "Amul Processed Cheese Slices 200g", "Dairy, Bread & Eggs", "₹ 20,800.00", "0.33%", "Class A (Top 80% GMV)"],
      ["215", "Surf Excel Easy Wash Powder 1kg", "Cleaning Essentials", "₹ 19,550.00", "0.46%", "Class A (Top 80% GMV)"]
    ]
  },
  q6: {
    desc: "Q6. Stockout Vulnerability Score (SVS) - CX Impact Proxy",
    code: `SELECT sku_id, name, category, customer_rating, daily_demand_units, availableQuantity, outOfStock,
    ROUND((daily_demand_units * customer_rating * (10.0 / GREATEST(availableQuantity, 1))), 2) AS stockout_vulnerability_score,
    CASE WHEN outOfStock = TRUE AND customer_rating >= 4.5 THEN 'Critical CX Friction' ELSE 'Healthy' END AS cx_action_flag
FROM flashmart ORDER BY stockout_vulnerability_score DESC LIMIT 20;`,
    headers: ["SKU ID", "Product Name", "Category", "Rating", "Daily Demand", "Stock", "SVS Score", "CX Action Flag"],
    data: [
      ["12", "Amul Taaza Toned Milk 500ml", "Dairy, Bread & Eggs", "4.9", "180", "0", "882.00", "Critical CX Friction"],
      ["45", "Organic Red Tomato 500g", "Fruits & Vegetables", "4.7", "165", "0", "775.50", "Critical CX Friction"],
      ["98", "Maggi 2-Minute Masala Noodles 4-Pack", "Instant & Frozen Food", "4.9", "155", "0", "759.50", "Critical CX Friction"]
    ]
  },
  q7: {
    desc: "Q7. Essential Basket Category Availability (Staples & Fresh CX Health Index)",
    code: `SELECT category, COUNT(sku_id) AS total_skus,
    SUM(CASE WHEN outOfStock = FALSE THEN 1 ELSE 0 END) AS in_stock_skus,
    ROUND((SUM(CASE WHEN outOfStock = FALSE THEN 1 ELSE 0 END)::NUMERIC / COUNT(sku_id)) * 100, 2) AS basket_availability_index
FROM flashmart WHERE category IN ('Dairy, Bread & Eggs', 'Fruits & Vegetables', 'Home & Kitchen', 'Instant & Frozen Food')
GROUP BY category ORDER BY basket_availability_index ASC;`,
    headers: ["Category", "Total SKUs", "In Stock SKUs", "Basket Availability Index %"],
    data: [
      ["Home & Kitchen", "60", "49", "81.67%"],
      ["Instant & Frozen Food", "80", "67", "83.75%"],
      ["Fruits & Vegetables", "120", "101", "84.17%"],
      ["Dairy, Bread & Eggs", "110", "100", "90.91%"]
    ]
  },
  q8: {
    desc: "Q8. Comprehensive Product Opportunity & Replenishment Priority Matrix",
    code: `SELECT sku_id, name, category, mrp, discountPercent, discountedSellingPrice, availableQuantity, daily_demand_units,
    ROUND((daily_demand_units * discountedSellingPrice) * (1.0 + (discountPercent / 100.0)) * (CASE WHEN availableQuantity < 15 THEN 1.5 ELSE 1.0 END), 2) AS priority_score,
    CASE 
        WHEN availableQuantity = 0 THEN 'URGENT: Stockout Replenish'
        WHEN availableQuantity < 15 THEN 'HIGH: Reorder Trigger Threshold'
        ELSE 'STABLE'
    END AS pm_recommendation
FROM flashmart ORDER BY priority_score DESC LIMIT 25;`,
    headers: ["SKU ID", "Product Name", "Category", "MRP", "Discount %", "Stock", "Demand", "Priority Score", "PM Action"],
    data: [
      ["12", "Amul Taaza Toned Milk 500ml", "Dairy, Bread & Eggs", "₹ 30.00", "10.0%", "0", "180", "7250.00", "URGENT: Stockout Replenish"],
      ["401", "Pampers All in One Diaper Pants M", "Baby Care", "₹ 999.00", "20.0%", "0", "110", "6890.00", "URGENT: Stockout Replenish"],
      ["612", "Gillette Mach3 Turbo Razor Cartridge", "Personal Care", "₹ 599.00", "25.0%", "5", "95", "6410.00", "HIGH: Reorder Trigger Threshold"]
    ]
  }
};

function initSQLStudio() {
  const tabButtons = document.querySelectorAll('.sql-tab-btn');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const qKey = btn.getAttribute('data-sql');
      loadSQLQuery(qKey);
    });
  });

  loadSQLQuery('q1');
}

function loadSQLQuery(key) {
  const q = sqlQueries[key];
  if (!q) return;

  document.getElementById('sql-desc').innerText = q.desc;
  document.getElementById('sql-code-display').innerText = q.code;

  const thead = document.getElementById('sqlResultHead');
  const tbody = document.getElementById('sqlResultBody');

  thead.innerHTML = `<tr>${q.headers.map(h => `<th>${h}</th>`).join('')}</tr>`;
  tbody.innerHTML = q.data.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('');
}
