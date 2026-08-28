const express = require('express');
const router = express.Router();
const { getStyleRecommendation } = require('../controllers/styleController');
const verifyToken = require('../middleware/verifyToken');
const User = require('../models/User');

router.post('/recommend', verifyToken, getStyleRecommendation);

router.get('/user-preferences', verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ success: false, error: "User not found" });
        }
        
        res.json({
            success: true,
            preferredColor: user.favoriteColor || "",
            preferredBudget: user.defaultBudget || "",
            frequentCategory: user.favoriteCategory || "",
            styleNotes: user.bioOrNotes || ""
        });
    } catch (err) {
        console.error("Error fetching user preferences:", err);
        res.status(500).json({ success: false, error: "Failed to fetch preferences" });
    }
});

module.exports = router;
