/* Q5 (operation 5).
What are the last 5 orders of a customer, without cancelled ones, and which books were in them?
$lookup follows items.bookId to get the titles. */

const customerId = db.orders.findOne({status: "Delivered"}, {customerId: 1}, {sort: {createdAt: -1}}).customerId
const result = db.orders.aggregate([
    {$match: {customerId: customerId, status: {$ne: "Cancelled"}}},
    {$sort: {createdAt: -1}},
    {$limit: 5},
    {$lookup: {from: "books", localField: "items.bookId", foreignField: "_id", as: "books"}},
    {$project: {createdAt: 1, status: 1, totalAmount: 1, items: 1, "books._id": 1, "books.title": 1}}
]).toArray()

printjson(result)