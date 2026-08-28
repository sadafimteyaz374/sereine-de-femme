const express = require('express');
const router = express.Router();
const { getStyleRecommendation } = require('../controllers/styleController');

router.post('/recommend', getStyleRecommendation);

module.exports = router;
