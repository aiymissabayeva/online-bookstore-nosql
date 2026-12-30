const { MongoClient, Decimal128, Int32 } = require("mongodb");
const path = require("path");

require("dotenv").config({
    path: path.join(__dirname, "../.env")
});

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB;

if (!uri || !dbName) {
    throw new Error("Missing database configuration.");
}

const client = new MongoClient(uri);

async function searchBooks(db) {
    const word = /the/i;
    const genres = ["Fantasy", "Mystery"];

    const result = await db.collection("books").find(
        {
            $and: [
                {
                    $or: [
                        { title: word },
                        { "authors.name": word }
                    ]
                },
                { genre: { $in: genres } },
                {
                    price: {
                        $gte: Decimal128.fromString("2000"),
                        $lte: Decimal128.fromString("15000")
                    }
                }
            ]
        },
        {
            projection: {
                _id: 0,
                title: 1,
                "authors.name": 1,
                genre: 1,
                price: 1,
                ratingAvg: 1
            }
        }
    )
        .sort({ ratingAvg: -1, title: 1 })
        .limit(10)
        .toArray();

    console.log("\n=== Q1: Search Books ===");

    console.table(result.map(book => ({
        title: book.title,
        authors: book.authors.map(a => a.name).join(", "),
        genre: book.genre,
        price: book.price.toString(),
        rating: book.ratingAvg
    })));

    console.log("Books found:", result.length);
}

async function placeOrder(db) {
    const quantity = 2;

    const customers = db.collection("customers");
    const books = db.collection("books");
    const orders = db.collection("orders");

    const session = client.startSession();

    let orderId;
    let bookId;
    let stockBefore;

    try {
        await session.withTransaction(async () => {
            const customer = await customers.findOne(
                {},
                {
                    projection: { _id: 1 },
                    sort: { _id: 1 },
                    session
                }
            );

            const book = await books.findOne(
                { stock: { $gte: quantity } },
                {
                    sort: { _id: 1 },
                    session
                }
            );

            if (!customer || !book) {
                throw new Error("Customer or available book not found.");
            }

            bookId = book._id;
            stockBefore = book.stock;

            const lines = await books.aggregate([
                { $match: { _id: bookId } },
                {
                    $project: {
                        price: 1,
                        total: {
                            $multiply: ["$price", quantity]
                        }
                    }
                }
            ], { session }).toArray();

            const line = lines[0];

            const stockUpdate = await books.updateOne(
                {
                    _id: bookId,
                    stock: { $gte: quantity }
                },
                {
                    $inc: {
                        stock: new Int32(-quantity)
                    }
                },
                { session }
            );

            if (stockUpdate.modifiedCount !== 1) {
                throw new Error("Insufficient stock.");
            }

            const result = await orders.insertOne(
                {
                    customerId: customer._id,
                    items: [
                        {
                            bookId: bookId,
                            quantity: new Int32(quantity),
                            purchasePrice: line.price
                        }
                    ],
                    totalAmount: line.total,
                    status: "Pending",
                    createdAt: new Date()
                },
                { session }
            );

            orderId = result.insertedId;

        }, {
            writeConcern: { w: "majority" }
        });

        const order = await orders.findOne({
            _id: orderId
        });

        const updatedBook = await books.findOne({
            _id: bookId
        });

        console.log("\n=== Q3: Place Order ===");
        console.log("Transaction committed successfully.");
        console.log("Order ID:", orderId.toString());
        console.log("Book:", updatedBook.title);
        console.log("Quantity:", quantity);
        console.log("Total amount:", order.totalAmount.toString(), "KZT");
        console.log("Order status:", order.status);
        console.log("Stock before:", stockBefore);
        console.log("Stock after:", updatedBook.stock);

    } finally {
        await session.endSession();
    }
}

async function main() {
    try {
        await client.connect();

        const db = client.db(dbName);

        await db.command({ ping: 1 });

        console.log("Connected to MongoDB successfully.");
        console.log("Database:", db.databaseName);

        await searchBooks(db);

        if (process.argv.includes("--place-order")) {
            await placeOrder(db);
        }

    } catch (error) {
        console.error("Database error:", error.message);
        process.exitCode = 1;
    } finally {
        await client.close();
        console.log("\nConnection closed.");
    }
}

main();