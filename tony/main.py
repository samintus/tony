from flask import Flask, jsonify, request
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId
import os

app = Flask(__name__)
CORS(app)

client = MongoClient("mongodb://admin:admin123@localhost:27017/?authSource=admin")
db = client["stock_manager"]
inventory_col = db["inventory"]

def serialize(doc):
    doc["_id"] = str(doc["_id"])
    return doc

@app.route('/inventory', methods=['GET'])
def get_inventory():
    search = request.args.get("search", "")
    query = {
        "$and": [
            {"active": {"$ne": False}},  # hide soft-deleted items
            {
                "$or": [
                    {"itemDescription": {"$regex": search, "$options": "i"}},
                    {"supplier": {"$regex": search, "$options": "i"}},
                    {"code": {"$regex": search, "$options": "i"}}
                ]
            }
        ]
    } if search else {"active": {"$ne": False}}

    results = inventory_col.find(query)
    return jsonify([serialize(doc) for doc in results])

@app.route('/inventory', methods=['POST'])
def add_inventory():
    data = request.json
    data["active"] = True  # ensure active by default
    result = inventory_col.insert_one(data)
    return jsonify({"message": "Item added", "id": str(result.inserted_id)}), 201


@app.route('/inventory/<id>', methods=['PUT'])
def update_inventory(id):
    data = request.json
    inventory_col.update_one({"_id": ObjectId(id)}, {"$set": data})
    return jsonify({"message": "Item updated"}), 200

@app.route('/inventory/<id>/disable', methods=['PATCH'])
def soft_delete_inventory(id):
    inventory_col.update_one({"_id": ObjectId(id)}, {"$set": {"active": False}})
    return jsonify({"message": "Item disabled"}), 200


@app.route('/inventory/<id>', methods=['DELETE'])
def delete_inventory(id):
    inventory_col.delete_one({"_id": ObjectId(id)})
    return jsonify({"message": "Item deleted"}), 200



if __name__ == '__main__':
    app.run(debug=True)
