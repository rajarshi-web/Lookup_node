const express= require('express');
const OrderController = require('../controller/OrderController');
const ProductController = require('../controller/ProductController');
const router=express.Router()


/***********Lookup */
router.get('/products-with-category',ProductController.getProductsWithCategory);
router.get('/products-search',ProductController.searchProducts);
router.get('/orders/:id/detail',OrderController.getOrderDetail);
router.get("/sales-by-category", OrderController.salesByCategory);
router.get("/top-products", OrderController.topProducts);


router.post('/create/category',ProductController.createCategory)
router.get('/category',ProductController.getCategory)


router.post('/create/product',ProductController.createProduct)
router.get('/product',ProductController.getProduct)

router.post('/create/user',ProductController.createUser)
router.get('/user',ProductController.getUser)

router.post('/create/order',OrderController.createOrder)
router.get('/order',OrderController.getOrder)



module.exports = router;