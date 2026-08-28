const cloudinary = require('cloudinary').v2;

// Cloudinary credentials come from environment variables — never hardcode them.
// Add these three to your .env (get them free from https://cloudinary.com/console):
//   CLOUDINARY_CLOUD_NAME=xxxx
//   CLOUDINARY_API_KEY=xxxx
//   CLOUDINARY_API_SECRET=xxxx
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

module.exports = cloudinary;
