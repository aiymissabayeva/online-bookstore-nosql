/* Q11 (operation 9).
How does the administrator remove withdrawn books from the catalogue
without breaking references in orders and reviews? */

const isbns = ["9786010000018", "9786010000025"]

for (const book of db.books.find({ISBN: {$in: isbns}}).toArray()) {
    const used = db.orders.findOne({"items.bookId": book._id}) || db.reviews.findOne({bookId: book._id})
    if (used) {
        print(book.title + " was ordered or reviewed, so it stays")
        continue
    }
    printjson(db.books.deleteOne({_id: book._id}))

    for (const a of book.authors) {
        if (!db.books.findOne({"authors.authorId": a.authorId})) {
            printjson(db.authors.deleteOne({_id: a.authorId}))
        }
    }
}
print("Withdrawn books left: " + db.books.countDocuments({ISBN: {$in: isbns}}))