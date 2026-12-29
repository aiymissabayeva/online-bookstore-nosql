
const store = db.getSiblingDB("online_bookstore_balnur");

// 1. Authors collection
store.createCollection("authors", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: ["_id", "name", "country"],
            properties: {
                _id: { bsonType: "objectId" },
                name: { bsonType: "string", minLength: 1 },
                biography: {
                    bsonType: "string",
                    maxLength: 5000
                },
                country: {
                    bsonType: "string",
                    minLength: 1
                }
            }
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});

// 2. Books collection
store.createCollection("books", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: [
                "_id", "title", "ISBN", "genre",
                "price", "stock", "publishedYear",
                "ratingAvg", "ratingCount", "authors"
            ],
            properties: {
                _id: { bsonType: "objectId" },
                title: { bsonType: "string", minLength: 1 },
                ISBN: {
                    bsonType: "string",
                    pattern: "^(978|979)[0-9]{10}$"
                },
                genre: { bsonType: "string", minLength: 1 },
                price: { bsonType: "decimal", minimum: 0 },
                stock: { bsonType: "int", minimum: 0 },
                publishedYear: {
                    bsonType: "int",
                    minimum: 1,
                    maximum: new Date().getFullYear()
                },
                ratingAvg: {
                    bsonType: "double",
                    minimum: 0,
                    maximum: 5
                },
                ratingCount: {
                    bsonType: "int",
                    minimum: 0
                },
                authors: {
                    bsonType: "array",
                    minItems: 1,
                    maxItems: 3,
                    items: {
                        bsonType: "object",
                        required: ["authorId", "name"],
                        properties: {
                            authorId: { bsonType: "objectId" },
                            name: {
                                bsonType: "string",
                                minLength: 1
                            }
                        }
                    }
                }
            }
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});

// 3. Customers collection
store.createCollection("customers", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: ["_id", "name", "email", "address"],
            properties: {
                _id: { bsonType: "objectId" },
                name: { bsonType: "string", minLength: 1 },
                email: {
                    bsonType: "string",
                    pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$"
                },
                phone: {
                    bsonType: "string",
                    pattern: "^\\+?[0-9]{7,15}$"
                },
                address: {
                    bsonType: "string",
                    minLength: 1
                }
            }
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});

// 4. Orders collection
store.createCollection("orders", {
    validator: {
        $and: [
            {
                $jsonSchema: {
                    bsonType: "object",
                    required: [
                        "_id", "customerId", "items",
                        "totalAmount", "status", "createdAt"
                    ],
                    properties: {
                        _id: { bsonType: "objectId" },
                        customerId: { bsonType: "objectId" },
                        items: {
                            bsonType: "array",
                            minItems: 1,
                            maxItems: 5,
                            items: {
                                bsonType: "object",
                                required: [
                                    "bookId",
                                    "quantity",
                                    "purchasePrice"
                                ],
                                properties: {
                                    bookId: {
                                        bsonType: "objectId"
                                    },
                                    quantity: {
                                        bsonType: "int",
                                        minimum: 1
                                    },
                                    purchasePrice: {
                                        bsonType: "decimal",
                                        minimum: 0
                                    }
                                }
                            }
                        },
                        totalAmount: {
                            bsonType: "decimal",
                            minimum: 0
                        },
                        status: {
                            bsonType: "string",
                            enum: [
                                "Pending",
                                "Confirmed",
                                "Shipped",
                                "Delivered",
                                "Cancelled"
                            ]
                        },
                        createdAt: { bsonType: "date" }
                    }
                }
            },
            {
                $expr: {
                    $eq: [
                        "$totalAmount",
                        {
                            $sum: {
                                $map: {
                                    input: "$items",
                                    as: "item",
                                    in: {
                                        $multiply: [
                                            "$$item.quantity",
                                            "$$item.purchasePrice"
                                        ]
                                    }
                                }
                            }
                        }
                    ]
                }
            }
        ]
    },
    validationLevel: "strict",
    validationAction: "error"
});

// 5. Reviews collection
store.createCollection("reviews", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: [
                "_id", "customerId", "bookId",
                "rating", "createdAt"
            ],
            properties: {
                _id: { bsonType: "objectId" },
                customerId: { bsonType: "objectId" },
                bookId: { bsonType: "objectId" },
                rating: {
                    bsonType: "int",
                    minimum: 1,
                    maximum: 5
                },
                comment: {
                    bsonType: "string",
                    maxLength: 2000
                },
                createdAt: { bsonType: "date" }
            }
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});

// Unique indexes for data integrity
store.books.createIndex(
    { ISBN: 1 },
    { unique: true }
);

store.customers.createIndex(
    { email: 1 },
    { unique: true }
);

store.reviews.createIndex(
    { customerId: 1, bookId: 1 },
    { unique: true }
);

// Confirmation
print("All five collections created successfully.");
printjson(store.getCollectionNames());
