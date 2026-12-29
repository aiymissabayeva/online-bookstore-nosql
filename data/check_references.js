const store = db;

const collections = [
    "authors",
    "books",
    "customers",
    "orders",
    "reviews"
];

for (const name of collections) {
    if (store.getCollection(name).countDocuments({}) === 0) {
        throw new Error(`Collection ${name} is empty or missing.`);
    }
}

function checkReference(
    collection,
    localField,
    foreignCollection
) {
    const result = store.getCollection(collection).aggregate([
        {
            $lookup: {
                from: foreignCollection,
                localField: localField,
                foreignField: "_id",
                as: "matched"
            }
        },
        {
            $match: {
                matched: { $size: 0 }
            }
        },
        {
            $count: "orphans"
        }
    ]).toArray();

    const count = result.length > 0
        ? result[0].orphans
        : 0;

    print(
        `${collection}.${localField} -> ${foreignCollection}: ${count} orphans`
    );

    return count;
}

function checkEmbeddedReference(
    collection,
    arrayField,
    referenceField,
    foreignCollection
) {
    const result = store.getCollection(collection).aggregate([
        {
            $unwind: `$${arrayField}`
        },
        {
            $lookup: {
                from: foreignCollection,
                localField: `${arrayField}.${referenceField}`,
                foreignField: "_id",
                as: "matched"
            }
        },
        {
            $match: {
                matched: { $size: 0 }
            }
        },
        {
            $count: "orphans"
        }
    ]).toArray();

    const count = result.length > 0
        ? result[0].orphans
        : 0;

    print(
        `${collection}.${arrayField}.${referenceField} -> ${foreignCollection}: ${count} orphans`
    );

    return count;
}

print("Checking collection references...\n");

let totalOrphans = 0;

totalOrphans += checkEmbeddedReference(
    "books", "authors", "authorId", "authors"
);

totalOrphans += checkReference(
    "orders", "customerId", "customers"
);

totalOrphans += checkEmbeddedReference(
    "orders", "items", "bookId", "books"
);

totalOrphans += checkReference(
    "reviews", "customerId", "customers"
);

totalOrphans += checkReference(
    "reviews", "bookId", "books"
);

print(`\nTotal orphan references: ${totalOrphans}`);

if (totalOrphans === 0) {
    print("No orphan references found.");
} else {
    throw new Error("Invalid references detected.");
}