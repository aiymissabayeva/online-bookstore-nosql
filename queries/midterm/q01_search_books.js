/* Q1. (operation 1)
Which books match the word typed in the search box (in the title OR in an author's name), belong to the chosen genres and
cost between 2,000 and 15,000 KZT? Best rated first, at most 10.*/

const word = /the/i
const genres = ["Fantasy", "Mystery"]
const result = db.books.find({
    $and: [
        {$or: [{title: word}, {"authors.name": word}]},
        {genre: {$in: genres}},
        {price: {$gte: NumberDecimal("2000"), $lte: NumberDecimal("15000")}}
    ]
}, {_id: 0, title: 1, "authors.name": 1, genre: 1, price: 1, ratingAvg: 1})
.sort({ratingAvg: -1, title: 1}).limit(10).toArray()

printjson(result)