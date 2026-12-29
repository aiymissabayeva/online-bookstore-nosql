const testDB = db.getSiblingDB("online_bookstore_balnur");

// Test 1: Valid author
const authorId = new ObjectId();

try {
    testDB.authors.insertOne({
        _id: authorId,
        name: "Test Author",
        country: "Kazakhstan"
    });

    print("PASS: Valid author accepted");

    testDB.authors.deleteOne({ _id: authorId });
} catch (error) {
    print("FAIL: " + error.message);
}

// Test 2: Invalid author (missing country)
const invalidAuthorId = new ObjectId();

try {
    testDB.authors.insertOne({
        _id: invalidAuthorId,
        name: "Invalid Author"
    });

    print("FAIL: Invalid author accepted");
    testDB.authors.deleteOne({ _id: invalidAuthorId });
} catch (error) {
    if (error.code === 121) {
        print("PASS: Invalid author rejected");
        print("Error code: " + error.code);
    } else {
        print("FAIL: " + error.message);
    }
}
// Helper function for validation tests
function checkValidation(collection, document, label, expectedCode = null) {
    document._id = new ObjectId();

    try {
        collection.insertOne(document);

        if (expectedCode === null) {
            print("PASS: " + label);
        } else {
            print("FAIL: " + label + " - document accepted");
        }

        collection.deleteOne({ _id: document._id });
    } catch (error) {
        if (expectedCode !== null && error.code === expectedCode) {
            print("PASS: " + label + " | Error code: " + error.code);
        } else {
            print("FAIL: " + label + " | " + error.message);
        }
    }
}

// Books validation
const validBook = {
    title: "Test Book",
    ISBN: "9780547928227",
    genre: "Fantasy",
    price: NumberDecimal("5990.00"),
    stock: NumberInt(45),
    publishedYear: NumberInt(2020),
    ratingAvg: Double(4.5),
    ratingCount: NumberInt(10),
    authors: [
        {
            authorId: new ObjectId(),
            name: "Test Author"
        }
    ]
};

checkValidation(testDB.books, {...validBook},
    "Valid book accepted");

checkValidation(testDB.books, {...validBook, stock: NumberInt(-5)},
    "Negative stock rejected", 121);

checkValidation(testDB.books, {...validBook, ISBN: "12345"},
    "Invalid ISBN rejected", 121);

// Customers validation
const validCustomer = {
    name: "Test Customer",
    email: "test@example.com",
    phone: "+77001234567",
    address: "Astana, Kazakhstan"
};

checkValidation(testDB.customers, {...validCustomer},
    "Valid customer accepted");

checkValidation(testDB.customers, {...validCustomer, email: "invalid-email"},
    "Invalid email rejected", 121);

// Orders validation
const validOrder = {
    customerId: new ObjectId(),
    items: [
        {
            bookId: new ObjectId(),
            quantity: NumberInt(2),
            purchasePrice: NumberDecimal("5990.00")
        }
    ],
    totalAmount: NumberDecimal("11980.00"),
    status: "Confirmed",
    createdAt: new Date()
};

checkValidation(testDB.orders, {...validOrder},
    "Valid order accepted");

checkValidation(testDB.orders, {...validOrder, status: "Unknown"},
    "Invalid order status rejected", 121);

checkValidation(testDB.orders, {
    ...validOrder,
    totalAmount: NumberDecimal("100.00")
}, "Incorrect order total rejected", 121);

// Reviews validation
const validReview = {
    customerId: new ObjectId(),
    bookId: new ObjectId(),
    rating: NumberInt(5),
    comment: "Excellent book!",
    createdAt: new Date()
};

checkValidation(testDB.reviews, {...validReview},
    "Valid review accepted");

checkValidation(testDB.reviews, {...validReview, rating: NumberInt(6)},
    "Invalid rating rejected", 121);

print("Validation testing completed.");
// Unique index testing
function checkUnique(collection, document, label) {
    const firstId = new ObjectId();
    const secondId = new ObjectId();

    try {
        collection.insertOne({
            ...document,
            _id: firstId
        });

        try {
            collection.insertOne({
                ...document,
                _id: secondId
            });

            print("FAIL: " + label);
        } catch (error) {
            if (error.code === 11000) {
                print("PASS: " + label + " | Error code: 11000");
            } else {
                print("FAIL: " + label + " | " + error.message);
            }
        }
    } catch (error) {
        print("FAIL: Test setup | " + error.message);
    } finally {
        collection.deleteMany({
            _id: { $in: [firstId, secondId] }
        });
    }
}

print("=== UNIQUE INDEX TESTING ===");

// Test duplicate ISBN
checkUnique(
    testDB.books,
    validBook,
    "Duplicate ISBN rejected"
);

// Test duplicate email
checkUnique(
    testDB.customers,
    validCustomer,
    "Duplicate email rejected"
);

// Test duplicate review
checkUnique(
    testDB.reviews,
    validReview,
    "Duplicate customer-book review rejected"
);

print("Unique index testing completed.");