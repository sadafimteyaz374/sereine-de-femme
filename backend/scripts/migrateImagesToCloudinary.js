/**
 * One-time migration script.
 *
 * Finds every product whose imageURL still points at the old local
 * "/uploads/<filename>" path, uploads that file (from the local backend/uploads
 * folder) to Cloudinary, and updates the product's imageURL + imagePublicId
 * to the new permanent Cloudinary URL.
 *
 * Run it once, locally, from the backend folder:
 *   node scripts/migrateImagesToCloudinary.js
 *
 * Requirements before running:
 *   - backend/.env must have MONGODB_URI and the three CLOUDINARY_* keys filled in.
 *   - The old image files must still exist in backend/uploads/ (same filenames
 *     that are referenced in each product's imageURL, e.g. "abc123..." for
 *     imageURL "/uploads/abc123...").
 *
 * Safe to re-run: products that already have a cloudinary.com imageURL are skipped.
 */

require('dotenv').config();
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const cloudinary = require('../config/cloudinary');
const Product = require('../models/Product');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

async function migrate() {
    if (!process.env.MONGODB_URI) {
        console.error('❌ MONGODB_URI missing in .env — aborting.');
        process.exit(1);
    }
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
        console.error('❌ Cloudinary credentials missing in .env — fill CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET first.');
        process.exit(1);
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const products = await Product.find({ imageURL: { $regex: '^/uploads/' } });
    console.log(`Found ${products.length} product(s) still using local image paths.\n`);

    let migrated = 0;
    let skippedMissingFile = 0;
    let failed = 0;

    for (const product of products) {
        const filename = product.imageURL.replace('/uploads/', '');
        const localPath = path.join(UPLOADS_DIR, filename);

        if (!fs.existsSync(localPath)) {
            console.warn(`⚠️  Skipping "${product.name}" — local file not found: ${localPath}`);
            skippedMissingFile++;
            continue;
        }

        try {
            const result = await cloudinary.uploader.upload(localPath, {
                folder: 'sereine-de-femme/products',
                transformation: [{ width: 1200, height: 1200, crop: 'limit' }],
            });

            product.imageURL = result.secure_url;
            product.imagePublicId = result.public_id;
            await product.save();

            console.log(`✅ Migrated "${product.name}" → ${result.secure_url}`);
            migrated++;
        } catch (err) {
            console.error(`❌ Failed to migrate "${product.name}":`, err.message);
            failed++;
        }
    }

    console.log('\n--- Migration summary ---');
    console.log(`Migrated:              ${migrated}`);
    console.log(`Skipped (file missing): ${skippedMissingFile}`);
    console.log(`Failed:                 ${failed}`);

    await mongoose.disconnect();
    process.exit(0);
}

migrate().catch((err) => {
    console.error('Migration crashed:', err);
    process.exit(1);
});
