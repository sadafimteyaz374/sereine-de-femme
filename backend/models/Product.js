const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
    name : {
        type: String,
        required: true
    },
    description : {
        type: String,
        required: true
    },
    price : {
        type: Number,
        required: true
    },
    category : {
        type: String,
        required: true
    },
    material : {
        type: String,
        required: true
    },
    imageURL : {
        type: String,
        required: true
    },
    // Cloudinary public_id — needed to delete/replace the image later.
    // Not present for older products created before the Cloudinary migration.
    imagePublicId: {
        type: String
    },
    stock : {
        type: Number,
        required: true,
        default: 0
    },
    createdAt : {
        type: Date,
        default: Date.now
    },
    keywords: { 
        type: [String], 
        default: [] 
    }
});

module.exports = mongoose.model('Product', ProductSchema);