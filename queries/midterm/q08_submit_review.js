/* Q8 (operation 8).
How is a new review saved together with the new average rating of the book?
Needs a replica set (or Atlas), because it uses a transaction. */

const rating = NumberInt(5)
let customerId, bookId

for (const order of db.orders.find({status: "Delivered"}).sort({createdAt: -1}).toArray()) {
    const candidate = order.items[0].bookId
    if (!db.reviews.findOne({customerId: order.customerId, bookId: candidate})) {
        customerId = order.customerId
        bookId = candidate
        break
    }
}
if (!bookId) throw new Error("Every delivered book is already reviewed")
printjson(db.books.findOne({_id: bookId}, {title: 1, ratingAvg: 1, ratingCount: 1}))

const session = db.getMongo().startSession()
const store = session.getDatabase(db.getName())

session.withTransaction(() => {
    store.reviews.insertOne({
        customerId: customerId,
        bookId: bookId,
        rating: rating,
        comment: "Arrived quickly, and the story kept me reading all weekend.",
        createdAt: new Date()
    })

    store.books.updateOne({_id: bookId}, [{$set: {
        ratingAvg: {$divide: [
            {$add: [{$multiply: ["$ratingAvg", "$ratingCount"]}, rating]},
            {$add: ["$ratingCount", 1]}
        ]},
        ratingCount: {$add: ["$ratingCount", 1]}
    }}])
}, {writeConcern: {w: "majority"}})

session.endSession()
printjson(db.books.findOne({_id: bookId}, {title: 1, ratingAvg: 1, ratingCount: 1}))