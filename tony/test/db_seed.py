from pymongo import MongoClient

client = MongoClient("mongodb://admin:admin123@localhost:27017/?authSource=admin")
db = client["stock_manager"]
inventory = db["inventory"]

# Optional: clear existing data
inventory.delete_many({})

inventory.insert_many([
    {
        "storageArea": "Main Cabinet A",
        "type": "Consumable",
        "itemDescription": "Sterile Gloves - Large",
        "supplier": "MedSupply Ltd.",
        "code": "MSL-GLV-L",
        "unitSize": "Box of 100",
        "order": "20",
        "orderStatus": "Pending",
        "contact": "John Doe - 021 123 4567"
    },
    {
        "storageArea": "Drawer B1",
        "type": "Equipment",
        "itemDescription": "Digital Thermometer",
        "supplier": "ThermoTech",
        "code": "TT-DIG-01",
        "unitSize": "Each",
        "order": "5",
        "orderStatus": "In Stock",
        "contact": "Jane Smith - 022 987 6543"
    }
])

print("✅ Inventory seeded.")
