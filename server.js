const express = require('express');
const path = require('path');
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// Mock product database
const products = require('./products.json');

// Recommendation engine
function getRecommendation(preferences) {
    const scores = products.map(product => {
        let score = 0;
        let maxScore = 0;

        // Budget scoring (weight: 30)
        maxScore += 30;
        const budgetMatch = {
            'budget': product.priceRange === 'budget',
            'mid-range': product.priceRange === 'mid-range',
            'premium': product.priceRange === 'premium',
            'luxury': product.priceRange === 'luxury'
        };
        if (budgetMatch[preferences.budget]) score += 30;

        // Use case scoring (weight: 25)
        maxScore += 25;
        if (product.useCases.includes(preferences.useCase)) score += 25;

        // Style scoring (weight: 20)
        maxScore += 20;
        if (product.style === preferences.style) score += 20;

        // Noise cancellation scoring (weight: 15)
        maxScore += 15;
        if (preferences.noiseCancellation === 'essential' && product.noiseCancellation) {
            score += 15;
        } else if (preferences.noiseCancellation === 'nice-to-have') {
            score += product.noiseCancellation ? 15 : 10;
        } else {
            score += 15;
        }

        // Connectivity scoring (weight: 10)
        maxScore += 10;
        if (preferences.connectivity === 'both' && product.connectivity === 'both') {
            score += 10;
        } else if (preferences.connectivity === product.connectivity) {
            score += 10;
        } else if (preferences.connectivity === 'wireless' && product.connectivity === 'both') {
            score += 8;
        } else if (preferences.connectivity === 'wired' && product.connectivity === 'both') {
            score += 8;
        }

        const matchScore = Math.round((score / maxScore) * 100);
        return { product, matchScore };
    });

    // Sort by score and return best match
    scores.sort((a, b) => b.matchScore - a.matchScore);
    return scores[0];
}

// API endpoint
app.post('/api/recommend', (req, res) => {
    try {
        const preferences = req.body;

        // Validate input
        if (!preferences.budget || !preferences.useCase || !preferences.style || 
            !preferences.noiseCancellation || !preferences.connectivity) {
            return res.status(400).json({ error: 'All preferences are required' });
        }

        // Get recommendation
        const recommendation = getRecommendation(preferences);

        // Simulate processing delay
        setTimeout(() => {
            res.json(recommendation);
        }, 1500);

    } catch (error) {
        console.error('Error processing recommendation:', error);
        res.status(500).json({ error: 'Failed to process recommendation' });
    }
});

// Serve frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🎧 Smart Headphone Recommender running on http://localhost:${PORT}`);
});
