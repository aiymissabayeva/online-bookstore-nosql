/* Q12 (operation 10).
How many orders were placed in each month and how much money did they bring?
Cancelled orders are not counted. */

const result = db.orders.aggregate([
    {$match: {status: {$ne: "Cancelled"}}},
    {$group: {
        _id: {$dateToString: {format: "%Y-%m", date: "$createdAt"}}, orders: {$sum: 1}, revenue: {$sum: "$totalAmount"}
    }}, {$sort: {_id: -1}}]).toArray()

printjson(result)