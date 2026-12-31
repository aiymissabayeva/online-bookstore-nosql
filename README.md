# Online Bookstore

Assignment 3 - Data Modeling: How to Think in Documents

Midterm Project - From Data Model to Working Database

Group: SE-2524

Team members:
- Aiym Issabayeva
- Zhannur Bakyt
- Balnur Oraztai

## Project Description

This project implements a MongoDB database for an online bookstore. Customers can search for books, place orders and leave reviews.

## Collections

- authors - 100 documents
- books - 300 documents
- customers - 200 documents
- orders - 1000 documents
- reviews - 600 documents

Total: 2200 documents.

## Design Patterns

- Computed Pattern
- Extended Reference Pattern

The project combines embedding and referencing to improve read performance and support data growth.

## Project Structure

- docs/a3/ - ERD and CRD diagrams.
- data/samples/ - Sample JSON documents.
- data/generated/ - Generated dataset.
- data/generate_data.js - Data generation script.
- data/import_data.js - Data import using insertMany.
- data/check_references.js - Reference integrity checks.
- schema/create_collections.js - Collection schemas, validators and unique indexes.
- schema/test_validation.js - Validation tests.
- app/ - Node.js application.
- queries/midterm/ - 12 CRUD queries, one file per query.
- docs/midterm/ - Midterm report, UML diagrams and final CRD.
- .env.example - Environment configuration template.

## Requirements

- MongoDB Atlas or MongoDB Community Server 8.0+
- mongosh 2.14.3
- mongoimport 100.16.1
- Node.js 24.24.0
- npm

## Setup Instructions

Run all commands from the project root unless otherwise specified.

Use an empty database and replace CLUSTER_HOST and USERNAME with your MongoDB Atlas connection details. The database user must have the required permissions.

### 1. Generate Data

```bash
node data/generate_data.js
```

### 2. Connect to MongoDB

```bash
mongosh "mongodb+srv://CLUSTER_HOST/online_bookstore" --username USERNAME
```

For a local MongoDB instance:

```bash
mongosh "mongodb://localhost:27017/online_bookstore"
```

Verify the selected database:

```javascript
db.getName()
```

### 3. Create Collections

Run in mongosh:

```javascript
load("schema/create_collections.js")
```

### 4. Test Schema Validation

Run before importing data:

```javascript
load("schema/test_validation.js")
```

Expected result: 15 passed tests.

### 5. Import Authors

Open another terminal in the project root:

```bash
mongoimport --uri "mongodb+srv://CLUSTER_HOST/online_bookstore" --username USERNAME --collection authors --file data/generated/authors.json --jsonArray
```

For a local MongoDB instance:

```bash
mongoimport --uri "mongodb://localhost:27017/online_bookstore" --collection authors --file data/generated/authors.json --jsonArray
```

### 6. Import Remaining Collections

Return to mongosh:

```javascript
load("data/import_data.js")
```

### 7. Verify Document Counts

```javascript
db.getCollectionNames().sort().forEach(name => {
    print(name + ": " + db.getCollection(name).countDocuments({}));
});
```

Expected total: 2200 documents.

### 8. Check Reference Integrity

```javascript
load("data/check_references.js")
```

Expected result: 0 orphan references.

### 9. Configure the Application

From the project root:

```bash
cp .env.example .env
```

Update MONGODB_URI and MONGODB_DB in the .env file using your own connection details.

Install dependencies:

```bash
cd app
npm ci
cd ..
```

### 10. Run the Application

```bash
node app/index.js
```

The application connects to MongoDB using the official Node.js driver.

Database credentials are stored in .env and are not included in the repository.


### Application Operations

Search books (Q1):

```bash
node app/index.js
```

Search books and place an order (Q3):

```bash
node app/index.js --place-order
```

Order creation and stock reduction are performed within a transaction.

Note: The --place-order option creates a new order and reduces book stock.

## Midterm Queries

The folder queries/midterm/ contains 12 queries, one file per query. Each file starts with a comment that states the business question and the number of the workload operation from Assignment 3.

| File | Operation | What it does | Type |
| --- | --- | --- | --- |
| q01_search_books.js | 1 | Search books by word, genre and price | Read |
| q02_book_details.js | 2 | Show a book page and its authors | Read |
| q03_place_order.js | 3 | Place an order and reduce the stock (transaction) | Write |
| q04_browse_genre.js | 4 | Show the best rated Fantasy books | Read |
| q05_order_history.js | 5 | Show the last 5 orders of a customer | Read |
| q06_book_reviews.js | 6 | Show the latest reviews of the most reviewed book | Read |
| q07_update_order_status.js | 7 | Mark the oldest confirmed order as shipped | Write |
| q08_submit_review.js | 8 | Add a review and update the book rating (transaction) | Write |
| q09_add_books.js | 9 | Add a new author and two books | Write |
| q10_rename_author.js | 9 | Correct the author's name in all copies (transaction) | Write |
| q11_delete_books.js | 9 | Delete the books added in Q9 | Write |
| q12_monthly_sales.js | 10 | Count orders and revenue for each month | Read |

### Run the Queries

Connect to the database with mongosh from the project root (step 2) and load a file:

```javascript
load("queries/midterm/q01_search_books.js")
```

Run the other files in the same way.

Notes:

- Q3, Q7, Q8, Q9, Q10 and Q11 change data. Run them in a test database.
- Run Q9, Q10 and Q11 in this order: Q9 adds the books, Q10 corrects the author's name, Q11 deletes the books.
- Q3, Q8 and Q10 use transactions. They work in MongoDB Atlas or in a local replica set, but not on a standalone local server.