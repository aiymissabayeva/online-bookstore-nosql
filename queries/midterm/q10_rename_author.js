/* Q10 (operation 9).
How is an author's name corrected in the author profile AND in every book that stores a copy of it?
Needs a replica set (or Atlas), because it uses a transaction. */

const newName = "Aigerim Nurlanova"
const author = db.authors.findOne({name: "Aigerim Nurlanva"})
if (!author) throw new Error("Author not found. Run Q9 first.")

const session = db.getMongo().startSession()
const store = session.getDatabase(db.getName())

session.withTransaction(() => {
    printjson(store.authors.updateOne({_id: author._id}, {$set: {name: newName}}))
    printjson(store.books.updateMany(
        {"authors.authorId": author._id},
        {$set: {"authors.$[a].name": newName}},
        {arrayFilters: [{"a.authorId": author._id}]}
    ))
}, {writeConcern: {w: "majority"}})

session.endSession()
printjson(db.books.find({"authors.authorId": author._id}, {_id: 0, title: 1, authors: 1}).toArray())