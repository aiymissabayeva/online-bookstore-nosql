const fs = require("fs");
const path = require("path");

const outputDir = path.join(__dirname, "generated");
fs.mkdirSync(outputDir, { recursive: true });

let seed = 42;

function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
}

function randomInt(min, max) {
    return Math.floor(random() * (max - min + 1)) + min;
}

function pick(array) {
    return array[randomInt(0, array.length - 1)];
}

function objectId(number) {
    return { $oid: number.toString(16).padStart(24, "0") };
}

function int32(value) {
    return { $numberInt: String(value) };
}

function decimal(value) {
    return { $numberDecimal: value.toFixed(2) };
}

function double(value) {
    return { $numberDouble: String(value) };
}

function randomDate() {
    const start = Date.UTC(2026, 0, 1);
    const end = Date.UTC(2026, 11, 28);

    return {
        $date: new Date(
            start + random() * (end - start)
        ).toISOString()
    };
}

function generateISBN(index) {
    const base = "978" + String(index).padStart(9, "0");

    let sum = 0;

    for (let i = 0; i < base.length; i++) {
        sum += Number(base[i]) * (i % 2 === 0 ? 1 : 3);
    }

    return base + ((10 - sum % 10) % 10);
}

function saveJSON(name, documents) {
    fs.writeFileSync(
        path.join(outputDir, `${name}.json`),
        JSON.stringify(documents, null, 2)
    );

    console.log(`${name}: ${documents.length} documents`);
}

function popularIndex(length) {
    return Math.floor(Math.pow(random(), 2) * length);
}

const firstNames = [
    "Amina", "Dana", "Aliya", "Miras", "Arman",
    "Sara", "Diana", "Adam", "Daniel", "Emma",
    "Sofia", "Anna", "Amir", "Maya", "Alex"
];

const lastNames = [
    "Morgan", "Taylor", "Reed", "Stone",
    "Wilson", "Parker", "Brooks", "Green",
    "Bennett", "Walker", "Sarsenov", "Karimov",
    "Amanov", "Omarov", "Martin"
];

const countries = [
    "Kazakhstan",
    "United Kingdom",
    "United States",
    "Canada",
    "Germany"
];

const cities = [
    "Astana", "Almaty", "Shymkent",
    "Karaganda", "Aktobe"
];

const genres = [
    "Fantasy", "Fiction", "Fiction",
    "Science Fiction", "Mystery",
    "Romance", "History", "Biography",
    "Fantasy", "Self-help"
];

const titleStarts = [
    "The Hidden", "The Lost", "The Silent",
    "The Last", "Beyond the", "Journey to",
    "Secrets of the", "The Forgotten",
    "The Golden", "The Dark",
    "The Endless", "The Bright",
    "The Ancient", "The Broken",
    "The Distant"
];

const titleEnds = [
    "Kingdom", "River", "Forest", "City",
    "Mountain", "Island", "Dream",
    "Garden", "Ocean", "World",
    "Horizon", "Library", "Stars",
    "Valley", "Moon", "Castle",
    "Road", "Winter", "Light", "Shadow"
];

const authors = [];

for (let i = 0; i < 100; i++) {
    const name =
        firstNames[i % firstNames.length] + " " +
        lastNames[Math.floor(i / firstNames.length)];

    authors.push({
        _id: objectId(1000 + i),
        name: name,
        biography: `${name} is a fictional author of literary works.`,
        country: pick(countries)
    });
}

const books = [];

for (let i = 0; i < 300; i++) {
    const bookAuthors = [];
    const authorCount = pick([1, 1, 1, 1, 2, 3]);
    const selected = new Set();

    selected.add(i % authors.length);

    while (selected.size < authorCount) {
        selected.add(randomInt(0, authors.length - 1));
    }

    for (const index of selected) {
        const author = authors[index];

        bookAuthors.push({
            authorId: author._id,
            name: author.name
        });
    }

    books.push({
        _id: objectId(2000 + i),
        title:
            titleStarts[i % titleStarts.length] + " " +
            titleEnds[Math.floor(i / titleStarts.length)],
        ISBN: generateISBN(i + 1),
        genre: pick(genres),
        price: decimal(randomInt(20, 150) * 100),
        stock: int32(randomInt(0, 150)),
        publishedYear: int32(randomInt(1980, 2025)),
        ratingAvg: double(0),
        ratingCount: int32(0),
        authors: bookAuthors
    });
}

const customers = [];

for (let i = 0; i < 200; i++) {
    customers.push({
        _id: objectId(3000 + i),
        name:
            firstNames[i % firstNames.length] + " " +
            lastNames[Math.floor(i / firstNames.length)],
        email: `customer${i + 1}@example.com`,
        address:
            `${randomInt(1, 150)} Example Street, ` +
            `${pick(cities)}, Kazakhstan`
    });
}

const orders = [];

const statuses = [
    "Delivered", "Delivered", "Delivered",
    "Delivered", "Shipped", "Confirmed",
    "Pending", "Cancelled"
];

for (let i = 0; i < 1000; i++) {
    const customer = customers[
        popularIndex(customers.length)
    ];

    const items = [];
    const selected = new Set();

    const itemCount = pick([1, 1, 2, 2, 3, 4, 5]);

    let total = 0;

    while (items.length < itemCount) {
        const index = popularIndex(books.length);

        if (selected.has(index)) {
            continue;
        }

        selected.add(index);

        const book = books[index];
        const quantity = pick([1, 1, 1, 2, 3]);
        const price = Number(book.price.$numberDecimal);

        items.push({
            bookId: book._id,
            quantity: int32(quantity),
            purchasePrice: decimal(price)
        });

        total += price * quantity;
    }

    orders.push({
        _id: objectId(4000 + i),
        customerId: customer._id,
        items: items,
        totalAmount: decimal(total),
        status: pick(statuses),
        createdAt: randomDate()
    });
}

const reviews = [];
const reviewPairs = new Set();

const ratingSums = Array(books.length).fill(0);
const ratingCounts = Array(books.length).fill(0);

const comments = {
    1: "The book did not meet my expectations.",
    2: "Some interesting ideas, but not very engaging.",
    3: "An enjoyable book with a few weaknesses.",
    4: "A well-written and interesting book.",
    5: "Excellent book. Highly recommended!"
};

while (reviews.length < 600) {
    const bookIndex = popularIndex(books.length);
    const customerIndex = randomInt(
        0, customers.length - 1
    );

    const pair = `${customerIndex}-${bookIndex}`;

    if (reviewPairs.has(pair)) {
        continue;
    }

    reviewPairs.add(pair);

    const rating = pick([1, 2, 3, 4, 4, 5, 5, 5]);

    reviews.push({
        _id: objectId(5000 + reviews.length),
        customerId: customers[customerIndex]._id,
        bookId: books[bookIndex]._id,
        rating: int32(rating),
        comment: comments[rating],
        createdAt: randomDate()
    });

    ratingSums[bookIndex] += rating;
    ratingCounts[bookIndex]++;
}

for (let i = 0; i < books.length; i++) {
    const count = ratingCounts[i];

    books[i].ratingCount = int32(count);

    books[i].ratingAvg = double(
        count === 0 ? 0 : ratingSums[i] / count
    );
}

console.log("Generating Online Bookstore data...\n");

saveJSON("authors", authors);
saveJSON("books", books);
saveJSON("customers", customers);
saveJSON("orders", orders);
saveJSON("reviews", reviews);

const totalDocuments =
    authors.length +
    books.length +
    customers.length +
    orders.length +
    reviews.length;

console.log(`\nTotal: ${totalDocuments} documents`);
console.log("Data generation completed successfully.");