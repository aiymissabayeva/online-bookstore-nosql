/* Q7 (operation 7).
How does the administrator mark the oldest confirmed order as shipped?
The old status is in the filter, so a cancelled order can never be shipped. */

const order = db.orders.findOne({status: "Confirmed"}, {_id: 1}, {sort: {createdAt: 1}})

if (!order) {
    print("There are no confirmed orders to ship.")
} else {
    printjson(db.orders.updateOne(
        {_id: order._id, status: "Confirmed"},
        {$set: {status: "Shipped"}}
    ))
    printjson(db.orders.findOne({_id: order._id}, {status: 1, createdAt: 1, totalAmount: 1}))
}