/* Q2 (operation 2).
What does the customer see on a book page: the book, its author names and its average rating?
The second query follows the reference to the full author profile. */

const bookId = db.books.findOne({}, {_id: 1}, {sort: {ratingCount: -1, _id: 1}})._id
const book = db.books.findOne(
    {_id: bookId},
    {title: 1, ISBN: 1, genre: 1, price: 1, stock: 1, publishedYear: 1, ratingAvg: 1, ratingCount: 1, authors: 1})
printjson(book)

const authorIds = book.authors.map(a => a.authorId)
const authors = db.authors.find({_id: {$in: authorIds}}).toArray()
printjson(authors)