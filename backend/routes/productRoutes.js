const express = require('express');
const router = express.Router();
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');

// Files go straight to Cloudinary instead of the local disk, so they
// survive redeploys/restarts on hosts like Render/Railway/Vercel whose
// filesystem is wiped every time the server restarts.
const storage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: 'sereine-de-femme/products',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        transformation: [{ width: 1200, height: 1200, crop: 'limit' }],
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max per image
});

const {
    addProduct,
    getAllProduct,
    getProductById,
    editProduct,
    deleteProduct,
    searchProducts,
    getNewArrivals,
    getCategories
} = require('../controllers/productController');


router.get('/search', searchProducts); 
router.get('/new', getNewArrivals); 
router.get('/all', getAllProduct);
router.get('/categories/list', getCategories);

router.post('/add', upload.single('image'), addProduct);


router.get('/:id', getProductById);
router.put('/:id', upload.single('image'), editProduct);
router.delete('/:id', deleteProduct);

module.exports = router;