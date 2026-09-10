import os
import random
import csv

# Set random seed for reproducible realistic dataset
random.seed(42)

output_dir = os.path.dirname(os.path.abspath(__file__))
os.makedirs(output_dir, exist_ok=True)
csv_filepath = os.path.join(output_dir, 'flashmart_v2_dataset.csv')

categories_config = {
    "Fruits & Vegetables": {
        "items": [
            ("Fresh Organic Onion", 1000, 35, 75), ("Red Tomato Fresh", 500, 25, 60), ("Hybrid Potato", 1000, 30, 50),
            ("Fresh Banana Robusta", 500, 40, 70), ("Royal Gala Apple", 400, 140, 220), ("Baby Spinach Pack", 200, 30, 50),
            ("Fresh Lemon 250g", 250, 25, 45), ("Green Capsicum", 250, 30, 60), ("Coriander / Dhania Bundle", 100, 15, 30),
            ("Button Mushroom Box", 200, 50, 90), ("Fresh Garlic Pack", 200, 40, 80), ("Pomegranate Seeded", 250, 120, 180)
        ],
        "weight_range": (100, 2000), "price_range": (20, 250), "discount_range": (5, 30)
    },
    "Dairy, Bread & Eggs": {
        "items": [
            ("Amul Taaza Fresh Toned Milk", 500, 27, 30), ("Amul Butter Pasteurized", 100, 56, 60), ("Mother Dairy Dahi", 400, 35, 45),
            ("White Sandwich Bread", 400, 35, 45), ("Brown Wheat Bread", 400, 45, 55), ("Farm Fresh Eggs 6 Pack", 350, 48, 65),
            ("Amul Malai Paneer Block", 200, 90, 110), ("Amul Processed Cheese Slices", 200, 130, 160), ("Nestle A+ Slim Milk", 1000, 75, 90),
            ("Epigamia Greek Yogurt Blueberries", 100, 50, 70), ("Nutralite Garlic Butter Spread", 100, 45, 65)
        ],
        "weight_range": (100, 1000), "price_range": (25, 200), "discount_range": (0, 20)
    },
    "Munchies & Snacks": {
        "items": [
            ("Lays Potato Chips India's Magic Masala", 50, 20, 20), ("Kurkure Masala Munch", 90, 20, 20), ("Doritos Cheese Nachos", 85, 35, 50),
            ("Haldiram's Bhujia Sev", 400, 100, 130), ("Pringles Sour Cream & Onion", 107, 115, 145), ("Too Yumm Karare", 75, 20, 30),
            ("Bisk Farm Salted Biscuits", 200, 30, 45), ("NutriChoice Digestive Biscuits", 250, 60, 85), ("Act II Butter Microwave Popcorn", 80, 40, 55),
            ("Makaroo Roasted Makhana Salted", 80, 99, 150), ("Haldiram's Soan Papdi Box", 500, 140, 180)
        ],
        "weight_range": (50, 500), "price_range": (20, 180), "discount_range": (0, 35)
    },
    "Cold Drinks & Juices": {
        "items": [
            ("Coca-Cola Soft Drink Bottle", 750, 40, 45), ("Thums Up Soft Drink Can", 300, 35, 40), ("Sprite Lemon Lime Soda", 750, 40, 45),
            ("Real Fruit Power Orange Juice", 1000, 110, 140), ("Paper Boat Aamras Juice", 250, 35, 45), ("Red Bull Energy Drink", 250, 125, 140),
            ("Bisleri Packaged Mineral Water", 1000, 20, 25), ("Ocean Fruit Water Peach", 500, 50, 65), ("Raw Pressery Tender Coconut Water", 200, 60, 80),
            ("Appy Fizz Sparkling Apple Juice", 250, 20, 25)
        ],
        "weight_range": (200, 2000), "price_range": (20, 160), "discount_range": (0, 25)
    },
    "Instant & Frozen Food": {
        "items": [
            ("Maggi 2-Minute Masala Noodles 4-Pack", 280, 56, 68), ("Yippee Magic Masala Noodles", 240, 45, 55), ("McCain French Fries Crispy", 420, 110, 150),
            ("Knorr Classic Tomato Soup", 53, 35, 45), ("MTR Ready to Eat Paneer Butter Masala", 300, 120, 160), ("Godrej Yummiez Chicken Nuggets", 300, 160, 220),
            ("Bambino Roasted Vermicelli", 400, 40, 60), ("Nissin Cup Noodles Seafood", 70, 50, 65)
        ],
        "weight_range": (70, 800), "price_range": (35, 300), "discount_range": (5, 30)
    },
    "Personal Care": {
        "items": [
            ("Dove Cream Beauty Bathing Soap 3x100g", 300, 160, 210), ("Nivea Soft Moisturizing Cream", 100, 180, 240), ("Head & Shoulders Anti-Dandruff Shampoo", 340, 280, 375),
            ("Colgate Strong Teeth Toothpaste", 200, 95, 125), ("Gillette Mach3 Turbo Razor Cartridge", 150, 450, 599), ("Mamaearth Onion Hair Oil", 250, 340, 449),
            ("Dettol Original Liquid Handwash Refill", 750, 140, 190), ("Lotus Herbals Sunscreen SPF 50", 100, 290, 395)
        ],
        "weight_range": (50, 1000), "price_range": (80, 750), "discount_range": (10, 40)
    },
    "Cleaning Essentials": {
        "items": [
            ("Surf Excel Easy Wash Detergent Powder", 1000, 140, 170), ("Vim Dishwash Gel Lemon", 750, 155, 199), ("Harpic Power Plus Toilet Cleaner", 1000, 170, 215),
            ("Lizol Disinfectant Surface Floor Cleaner", 975, 180, 230), ("Comfort After Wash Fabric Conditioner", 860, 210, 260), ("Colin Glass and Surface Cleaner", 500, 90, 120)
        ],
        "weight_range": (300, 2000), "price_range": (80, 450), "discount_range": (5, 35)
    },
    "Home & Kitchen": {
        "items": [
            ("Duracell AA Alkaline Batteries 4-Pack", 120, 160, 200), ("Fortune Sunlite Sunflower Oil 1L", 910, 140, 175), ("Aashirvaad Shuddh Chakki Atta 5kg", 5000, 230, 280),
            ("Tata Salt Vacuum Evaporated", 1000, 25, 28), ("Tata Sampann Unpolished Toor Dal", 1000, 160, 200), ("Fortune Premium Kachi Ghani Mustard Oil", 1000, 150, 185)
        ],
        "weight_range": (100, 5000), "price_range": (30, 850), "discount_range": (5, 25)
    },
    "Baby Care": {
        "items": [
            ("Pampers All in One Diaper Pants M", 500, 699, 999), ("Huggies Nature Care Baby Wipes 72s", 300, 140, 199), ("Johnson's Baby Powder", 200, 180, 235),
            ("Cerelac Wheat Apple Baby Cereal", 300, 230, 285), ("Sebamed Baby Gentle Wash", 200, 450, 599)
        ],
        "weight_range": (200, 1500), "price_range": (140, 1200), "discount_range": (10, 30)
    },
    "Meat & Seafood": {
        "items": [
            ("Licious Fresh Chicken Curry Cut", 500, 175, 220), ("Licious Boneless Chicken Breast", 450, 230, 290), ("Fresh Basa Fish Fillet Frozen", 500, 280, 380),
            ("Farm Fresh Eggs Brown 10 Pack", 550, 110, 140), ("Mutton Curry Cut Fresh", 500, 480, 590)
        ],
        "weight_range": (300, 1000), "price_range": (120, 850), "discount_range": (5, 25)
    }
}

rows = []
sku_counter = 1

# Generate 1,000 realistic SKUs across categories
for i in range(1000):
    cat_name = list(categories_config.keys())[i % len(categories_config)]
    cfg = categories_config[cat_name]
    
    base_item = cfg["items"][i % len(cfg["items"])]
    item_name_prefix, default_weight, default_dsp, default_mrp = base_item
    
    variant_suffix = f"Variant #{ (i // len(cfg['items'])) + 1 }" if (i >= len(cfg['items'])) else ""
    full_name = f"{item_name_prefix} {variant_suffix}".strip()
    
    mrp = round(random.uniform(default_mrp * 0.8, default_mrp * 1.5), 2)
    discount_pct = round(random.choice([0.0, 5.0, 10.0, 12.5, 15.0, 20.0, 25.0, 30.0, 40.0]), 2)
    dsp = round(mrp * (1.0 - (discount_pct / 100.0)), 2)
    
    is_out_of_stock = random.random() < 0.14
    if is_out_of_stock:
        avail_qty = 0
    else:
        avail_qty = random.randint(1, 140)
        
    total_qty = avail_qty + random.randint(10, 100)
    weight = int(default_weight * random.choice([0.8, 1.0, 1.2, 1.5]))
    daily_demand = random.randint(5, 180)
    rating = round(random.uniform(3.7, 4.9), 1)

    rows.append({
        'sku_id': sku_counter,
        'category': cat_name,
        'name': full_name,
        'mrp': f"{mrp:.2f}",
        'discountPercent': f"{discount_pct:.2f}",
        'availableQuantity': avail_qty,
        'discountedSellingPrice': f"{dsp:.2f}",
        'weightInGms': weight,
        'outOfStock': 'TRUE' if is_out_of_stock else 'FALSE',
        'quantity': total_qty,
        'daily_demand_units': daily_demand,
        'customer_rating': rating
    })
    sku_counter += 1

fieldnames = ['sku_id', 'category', 'name', 'mrp', 'discountPercent', 'availableQuantity',
              'discountedSellingPrice', 'weightInGms', 'outOfStock', 'quantity', 'daily_demand_units', 'customer_rating']

with open(csv_filepath, mode='w', newline='', encoding='utf-8') as f:
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(rows)

print(f"Successfully generated 1,000 SKUs in {csv_filepath}")
