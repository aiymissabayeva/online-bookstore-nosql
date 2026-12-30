/* Q3. (operation 3)
How is an order for 2 copies of a book saved so that the stock never becomes negative and no order is lost?
Needs a replica set (or Atlas), because it uses a transaction. */

const quantity = NumberInt(2)
const customerId = db.customers.findOne({}, {_id: 1}, {sort: {_id: 1}})._id
const bookId = db.books.findOne({ stock: { $gte: quantity } }, { _id: 1 }, { sort: { _id: 1 } })._id
const session = db.getMongo().startSession()
const store = session.getDatabase(db.getName())
let orderId

session.withTransaction(() => {
    const line = store.books.aggregate([
        {$match: {_id: bookId }}, {$project: {price: 1, total: {$multiply: ["$price", quantity]}}}]).toArray()[0]
    
    const stockUpdate = store.books.updateOne({_id: bookId, stock: {$gte: quantity}},{$inc: {stock: NumberInt(-quantity)}})
    
    if (stockUpdate.modifiedCount !== 1) throw new Error("Insufficient stock")
        
        orderId = store.orders.insertOne({
            customerId: customerId,
            items: [{ bookId: bookId, quantity: quantity, purchasePrice: line.price }],
            totalAmount: line.total,
            status: "Pending",
            createdAt: new Date()}).insertedId}, {writeConcern: {w: "majority"}})

session.endSession()
printjson(db.orders.findOne({_id: orderId}))
printjson(db.books.findOne({_id: bookId}, {title: 1, stock: 1}))