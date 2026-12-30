/* Q9 (operation 9).
How does the administrator add a new author and two of their books to the catalogue?
The author's name has a typo on purpose: Q10 corrects it. */

if (db.books.findOne({ISBN: {$in: ["9786010000018", "9786010000025"]}})) {
    throw new Error("These books are already in the catalogue. Run Q11 first.")
}

const author = {_id: new ObjectId(), name: "Aigerim Nurlanva", biography: "Kazakh writer of fantasy novels.", country: "Kazakhstan"}
printjson(db.authors.insertOne(author))
printjson(db.books.insertMany([
    {
        title: "The Silent Steppe", ISBN: "9786010000018", genre: "Fantasy",
        price: NumberDecimal("5490.00"), stock: NumberInt(30), publishedYear: NumberInt(2026),
        ratingAvg: Double(0), ratingCount: NumberInt(0),
        authors: [{authorId: author._id, name: author.name}]
    },
    {
        title: "The Golden Eagle", ISBN: "9786010000025", genre: "Fantasy",
        price: NumberDecimal("6290.00"), stock: NumberInt(20), publishedYear: NumberInt(2026),
        ratingAvg: Double(0), ratingCount: NumberInt(0),
        authors: [{authorId: author._id, name: author.name}]
    }
]))