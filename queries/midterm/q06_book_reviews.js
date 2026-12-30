/* Q6 (operation 6).
What do customers write about the most reviewed book?
Only reviews with a non-empty comment, newest first, at most 5, with the name of the reviewer. */

const bookId = db.books.findOne({}, {_id: 1}, {sort: {ratingCount: -1, _id: 1}})._id
const result = db.reviews.aggregate([
    {$match: {bookId: bookId, comment: {$type: "string", $not: /^\s*$/}}},
    {$sort: {createdAt: -1}},
    {$limit: 5},
    {$lookup: {from: "customers", localField: "customerId", foreignField: "_id", as: "customer"}},
    {$project: {_id: 0, rating: 1, comment: 1, createdAt: 1, "customer.name": 1}}
]).toArray()

printjson(result)