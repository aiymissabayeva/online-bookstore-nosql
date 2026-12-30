/* Q4 (operation 4).
Which Fantasy books should the genre page show first?
Only books that have ratings; hide those that are out of stock or rated below 3. Best rated first, at most 10. */

const result = db.books.find(
    {genre: "Fantasy", ratingCount: {$gt: 0}, $nor: [{stock: 0}, {ratingAvg: {$lt: 3}}]},
    {_id: 0, title: 1, "authors.name": 1, price: 1, ratingAvg: 1, ratingCount: 1}
).sort({ratingAvg: -1, ratingCount: -1}).limit(10).toArray()

printjson(result)