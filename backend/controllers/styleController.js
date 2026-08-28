const axios = require('axios');
const Product = require('../models/Product');
const User = require('../models/User');

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'openai/gpt-oss-120b';

const MAX_CANDIDATES = 60;

const getStyleRecommendation = async (req, res) => {
    try {
        let { occasion, color, budget, notes, category } = req.body;

        // Agar request me koi preference nahi aayi, aur user logged-in hai, toh DB se preferences uthayein
        if (!occasion && !color && !category && !notes && !budget && req.user && req.user.id) {
            const user = await User.findById(req.user.id);
            if (user) {
                color = color || user.favoriteColor || "";
                budget = budget || user.defaultBudget || "";
                category = category || user.favoriteCategory || "";
                notes = notes || user.bioOrNotes || "";
            }
        }

        // Check karein ki ab bhi koi preference available hai ya nahi
        if (!occasion && !color && !category && !notes && !budget) {
            return res.status(400).json({
                success: false,
                error: 'Please share at least one style preference or save your preferences in your profile.'
            });
        }

        if (!process.env.GROQ_API_KEY) {
            return res.status(500).json({
                success: false,
                error: 'AI stylist is not configured on the server (missing GROQ_API_KEY).'
            });
        }

        const filter = { stock: { $gt: 0 } };
        if (category) filter.category = new RegExp(category, 'i');
        if (budget) filter.price = { $lte: Number(budget) };

        let candidates = await Product.find(filter)
            .select('name description price category material keywords imageURL') // <--- imageURL added here
            .sort({ createdAt: -1 })
            .limit(MAX_CANDIDATES)
            .lean();

        if (candidates.length < 5) {
            candidates = await Product.find({ stock: { $gt: 0 } })
                .select('name description price category material keywords imageURL') // <--- imageURL added here
                .sort({ createdAt: -1 })
                .limit(MAX_CANDIDATES)
                .lean();
        }

        if (candidates.length === 0) {
            return res.status(404).json({ success: false, error: 'No products currently in stock to recommend.' });
        }

        const catalogForPrompt = candidates.map(p => ({
            id: p._id.toString(),
            name: p.name,
            category: p.category,
            material: p.material,
            price: p.price,
            keywords: p.keywords,
            imageURL: p.imageURL, // <--- imageURL passed to prompt mapping
            description: (p.description || '').slice(0, 140)
        }));

        const preferenceLines = [
            occasion && `Occasion: ${occasion}`,
            color && `Preferred color(s): ${color}`,
            category && `Preferred category: ${category}`,
            budget && `Budget: up to ₹${budget}`,
            notes && `Additional notes: ${notes}`
        ].filter(Boolean).join('\n');

        const systemPrompt = `You are the in-house AI stylist for "Sereine De Femme", a women's jewellery & accessories brand.
Given a shopper's style preferences and a JSON list of available products, pick the best-matching items.

Rules:
- Only choose product ids that exist in the provided catalog. Never invent ids or products.
- Choose between 3 and 6 products, ranked best match first.
- **IMPORTANT COLOR / OCCASION MATCHING RULE:** If we do not have an exact product matching the user's preferred color or exact occasion, DO NOT panic or fail. Instead, pick the closest or most complementary pieces available in stock (e.g., versatile Gold, Silver, or Pearl pieces that blend well with any outfit/color).
- In the "reason" field for each product, if it's not an exact color match, gracefully explain why this piece works well as an alternative (e.g., "While we don't have this in that exact tone, this gold finish beautifully complements your look").
- Respond with STRICT JSON only, no markdown, no commentary outside the JSON, matching exactly this shape:
{
  "styleSummary": "one short friendly sentence describing the overall look you curated",
  "recommendations": [
    { "id": "<product id from catalog>", "reason": "one short sentence on why this piece fits their preferences (or why this alternative works)" }
  ]
}`;

        const userPrompt = `Shopper preferences:\n${preferenceLines}\n\nAvailable products (JSON):\n${JSON.stringify(catalogForPrompt)}`;

        const groqResponse = await axios.post(
            GROQ_URL,
            {
                model: GROQ_MODEL,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ],
                temperature: 0.4,
                response_format: { type: 'json_object' }
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                timeout: 20000
            }
        );

        const raw = groqResponse.data?.choices?.[0]?.message?.content || '{}';
        let parsed;
        try {
            parsed = JSON.parse(raw);
        } catch (e) {
            console.error('Failed to parse Groq JSON response:', raw);
            return res.status(502).json({ success: false, error: 'AI stylist returned an unexpected response. Please try again.' });
        }

        const recommendations = Array.isArray(parsed.recommendations) ? parsed.recommendations : [];

        const candidateMap = new Map(candidates.map(p => [p._id.toString(), p]));
        const results = recommendations
            .filter(r => candidateMap.has(r.id))
            .map(r => ({
                ...candidateMap.get(r.id),
                reason: r.reason
            }));

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                error: "Couldn't find a confident match for those preferences — try loosening your filters."
            });
        }

        res.status(200).json({
            success: true,
            styleSummary: parsed.styleSummary || '',
            data: results
        });
    } catch (error) {
        console.error('AI style recommendation error:', error.response?.data || error.message);
        res.status(500).json({ success: false, error: 'Something went wrong generating your style recommendations.' });
    }
};

module.exports = { getStyleRecommendation };