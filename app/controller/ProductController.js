const { Validator } = require("node-input-validator");
const Product = require("../model/Product");
const Category = require("../model/category");
const User = require("../model/user")

class ProductController {

    async createProduct(req, res) {
        try{
            const data = await Product.create(req.body);
            return res.status(201).json({
                message: "Data added successfully",
                data: data,
              });
        }catch(error){
            console.log(error);
        }
    }

    async getProduct(req, res) {
        try {
            const data = await Product.find();
            return res.status(200).json({
                message: "Data added successfully",
                data: data,
            });
        } catch (error) {
            console.log(error);
        }
    }


    async createCategory(req, res) {
        try {
            console.log(req.body);
            const data = await Category.create(req.body);
            return res.status(201).json({
                message: "Data added successfully",
                data: data,
            });
        } catch (error) {
            console.log(error);
        }
    }


    async getCategory(req, res) {
        try {
            const data = await Category.find();
            return res.status(200).json({
                message: "Data added successfully",
                data: data,
            });
        } catch (error) {
            console.log(error);
        }
    }



    async createUser(req, res) {
        try{
            const data = await User.create(req.body);
            return res.status(201).json({
                message: "Data added successfully",
                data: data,
              });
        }catch(error){
            console.log(error);
        }
    }

    async getUser(req, res) {
        try {
            const data = await User.find();
            return res.status(200).json({
                message: "Data added successfully",
                data: data,
            });
        } catch (error) {
            console.log(error);
        }
    }

    async getProductsWithCategory(req, res) {
        try {
            const products = await Product.aggregate([
                {
                    $lookup: {
                        from: "categories",
                        localField: "categoryId",
                        foreignField: "_id",
                        as: "category",
                    },
                },
                { $unwind: "$category" },
                {
                    $project: {
                        productName: 1,
                        price: 1,
                        tags: 1,
                        createdAt: 1,
                        category: {
                            _id: "$category._id",
                            name: "$category.category_name",
                        },
                    },
                },
            ]);

            res.json({ success: true, data: products });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    }

    async searchProducts(req, res) {
        try {
            const {
                search = "",
                minPrice,
                maxPrice,
                tags,
                page = 1,
                limit = 10,
            } = req.query;

            const pageNum = Math.max(parseInt(page) || 1, 1);
            const limitNum = Math.max(parseInt(limit) || 10, 1);
            const skip = (pageNum - 1) * limitNum;

            const match = {};

            if (search) {
                match.$or = [
                    { name: { $regex: search, $options: "i" } },
                    { tags: { $regex: search, $options: "i" } },
                ];
            }

            if (minPrice) {
                match.price = match.price || {};
                match.price.$gte = Number(minPrice);
            }
            if (maxPrice) {
                match.price = match.price || {};
                match.price.$lte = Number(maxPrice);
            }

            if (tags) {
                const tagArray = tags.split(",").map((t) => t.trim());
                match.tags = { $all: tagArray };
            }

            const pipeline = [
                { $match: match },
                { $sort: { createdAt: -1 } },
                {
                    $facet: {
                        metadata: [{ $count: "total" }],
                        data: [{ $skip: skip }, { $limit: limitNum }],
                    },
                },
            ];

            const result = await Product.aggregate(pipeline);
            const metadata = result[0].metadata[0] || { total: 0 };

            res.json({
                success: true,
                page: pageNum,
                limit: limitNum,
                total: metadata.total,
                results: result[0].data,
            });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    }
}


module.exports = new ProductController()