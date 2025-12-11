const { Validator } = require("node-input-validator");
const mongoose = require("mongoose");
const Order = require("../model/order");

class OrderController {

    async createOrder(req, res) {
        try {
            const data = await Order.create(req.body);
            return res.status(201).json({
                message: "Data added successfully",
                data: data,
            });
        } catch (error) {
            console.log(error);
        }
    }

    async getOrder(req, res) {
        try {
            const data = await Order.find();
            return res.status(200).json({
                message: "Data added successfully",
                data: data,
            });
        } catch (error) {
            console.log(error);
        }
    }



    async getOrderDetail(req, res) {
        try {
            const orderId = req.params.id;

            // Validate if user exist in our database
            const OrderValid = await Order.findOne({ _id: orderId });
            
            
            if (!OrderValid) {
                return res.status(400).json({ success: false, error: "Invalid Order ID" });
            }

            const result = await Order.aggregate([
                { $match: { _id: new mongoose.Types.ObjectId(orderId) } },
                {
                    $lookup: {
                        from: "products",
                        localField: "productId",
                        foreignField: "_id",
                        as: "product",
                    },
                },
                { $unwind: "$product" },

                {
                    $lookup: {
                        from: "users",
                        localField: "userId",
                        foreignField: "_id",
                        as: "user",
                    },
                },
                { $unwind: "$user" },

                {
                    $project: {
                        _id: 1,
                        status: 1,
                        createdAt: 1,
                        qty: 1,
                        price: 1,
                        orderTotal: { $multiply: ["$qty", "$price"] },
                        user: {
                            _id: "$user._id",
                            name: "$user.userName",
                            email: "$user.email",
                        },
                        product: {
                            _id: "$product._id",
                            name: "$product.productName",
                            price: "$product.price",
                        },
                    },
                },
            ]);

            if (!result.length)
                return res.status(404).json({ success: false, error: "Order not found" });

            res.json({ success: true, data: result[0] });
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    }

    async salesByCategory(req, res) {
        try {
            const { start, end } = req.query;

            const pipeline = [
                {
                    $match: {
                        status: "completed",
                        createdAt: {
                            $gte: new Date(start || "1970-01-01"),
                            $lte: new Date(end || Date.now()),
                        },
                    },
                },

                {
                    $lookup: {
                        from: "products",
                        localField: "productId",
                        foreignField: "_id",
                        as: "product",
                    },
                },
                { $unwind: "$product" },

                {
                    $group: {
                        _id: "$product.categoryId",
                        totalSales: { $sum: { $multiply: ["$qty", "$price"] } },
                        unitsSold: { $sum: "$qty" },
                        avgPrice: { $avg: "$price" },
                    },
                },
                {
                    $lookup: {
                        from: "categories",
                        localField: "_id",
                        foreignField: "_id",
                        as: "category",
                    },
                },
                { $unwind: "$category" },

                {
                    $project: {
                        categoryId: "$_id",
                        categoryName: "$category.category_name",
                        totalSales: 1,
                        unitsSold: 1,
                        avgPrice: 1,
                    },
                },
                { $sort: { totalSales: -1 } },
            ];

            const results = await Order.aggregate(pipeline);
            res.json({ success: true, data: results });

        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    }

    async topProducts(req, res) {
        try {
            const limit = Number(req.query.limit) || 10;

            const pipeline = [
                { $match: { status: "completed" } },

                {
                    $group: {
                        _id: "$productId",
                        unitsSold: { $sum: "$qty" },
                        totalRevenue: { $sum: { $multiply: ["$qty", "$price"] } },
                    },
                },
                { $sort: { unitsSold: -1 } },
                { $limit: limit },

                {
                    $lookup: {
                        from: "products",
                        localField: "_id",
                        foreignField: "_id",
                        as: "product",
                    },
                },
                { $unwind: "$product" },

                {
                    $project: {
                        productId: "$_id",
                        productName: "$product.name",
                        price: "$product.price",
                        unitsSold: 1,
                        totalRevenue: 1,
                    },
                },
            ];

            let top = await Order.aggregate(pipeline);
            top = top.map((p, i) => ({ rank: i + 1, ...p }));

            res.json({ success: true, data: top });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    }
}


module.exports = new OrderController()