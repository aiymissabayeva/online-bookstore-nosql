const { MongoClient } = require("mongodb");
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

async function main() {
    try {
        await client.connect();

        const db = client.db(dbName);

        await db.command({ ping: 1 });

        console.log("Connected to MongoDB Atlas successfully.");
        console.log("Database:", db.databaseName);

        const collections = await db.listCollections().toArray();

        console.log("\nAvailable collections:");

        for (const collection of collections) {
            console.log(collection.name);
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