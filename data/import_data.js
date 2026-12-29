const fs = require("fs");

const store = db.getSiblingDB("online_bookstore");

const collections = [
    "books",
    "customers",
    "orders",
    "reviews"
];

for (const name of collections) {
    const file = `data/generated/${name}.json`;

    const documents = EJSON.parse(
        fs.readFileSync(file, "utf8"),
        { relaxed: false }
    );

    const result = store
        .getCollection(name)
        .insertMany(documents);

    print(
        `${name}: ${Object.keys(result.insertedIds).length} documents imported`
    );
}

print("Data import completed successfully.");