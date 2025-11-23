const express = require('express');
const path = require('path');
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Mock product database
const products = require('./products.json');

// FEATURE FLAG CONFIGURATION
const FEATURE_FLAGS = {
    USE_AI_RECOMMENDATION: process.env.USE_AI_RECOMMENDATION === 'true' || false,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY || null
};

console.log('🚀 Feature Flags:', {
    AI_Mode: FEATURE_FLAGS.USE_AI_RECOMMENDATION ? 'ENABLED' : 'DISABLED (Rule-Based)',
    API_Key_Set: !!FEATURE_FLAGS.OPENAI_API_KEY
});

// RULE-BASED RECOMMENDATION ENGINE
function getRuleBasedRecommendation(preferences) {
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
        return { product, matchScore, method: 'rule-based' };
    });

    scores.sort((a, b) => b.matchScore - a.matchScore);
    return scores[0];
}

// AI-POWERED RECOMMENDATION ENGINE
async function getAIRecommendation(preferences) {
    if (!FEATURE_FLAGS.OPENAI_API_KEY) {
        console.warn('⚠️  OpenAI API key not set. Falling back to rule-based recommendation.');
        return getRuleBasedRecommendation(preferences);
    }

    try {
        const OpenAI = require('openai');
        const openai = new OpenAI({ apiKey: FEATURE_FLAGS.OPENAI_API_KEY });

        const productSummary = products.map(p => ({
            id: p.id,
            name: p.name,
            price: p.price,
            priceRange: p.priceRange,
            useCases: p.useCases,
            style: p.style,
            noiseCancellation: p.noiseCancellation,
            connectivity: p.connectivity
        }));

        const prompt = `You are a headphone expert. Based on these user preferences:
- Budget: ${preferences.budget}
- Primary use case: ${preferences.useCase}
- Style: ${preferences.style}
- Noise cancellation: ${preferences.noiseCancellation}
- Connectivity: ${preferences.connectivity}

Available products:
${JSON.stringify(productSummary, null, 2)}

Task: Recommend the SINGLE BEST product that matches these preferences. Consider:
1. Budget must be respected (highest priority)
2. Use case fit is crucial
3. Style preference matters
4. Noise cancellation importance varies
5. Connectivity is flexible

Respond with ONLY a JSON object in this exact format (no markdown, no explanation):
{
  "productId": <number>,
  "matchScore": <number 0-100>,
  "reasoning": "<brief explanation>"
}`;

        console.log('🤖 Calling OpenAI API...');
        
        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { 
                    role: "system", 
                    content: "You are a precise product recommendation assistant. Always respond with valid JSON only." 
                },
                { role: "user", content: prompt }
            ],
            temperature: 0.3,
            max_tokens: 200
        });

        const aiResponse = completion.choices[0].message.content.trim();
        console.log('✅ AI Response received');

        const aiResult = JSON.parse(aiResponse);
        const recommendedProduct = products.find(p => p.id === aiResult.productId);
        
        if (!recommendedProduct) {
            throw new Error('AI recommended non-existent product');
        }

        return {
            product: recommendedProduct,
            matchScore: aiResult.matchScore,
            reasoning: aiResult.reasoning,
            method: 'ai-powered'
        };

    } catch (error) {
        console.error('❌ AI recommendation failed:', error.message);
        console.log('🔄 Falling back to rule-based recommendation...');
        
        const fallback = getRuleBasedRecommendation(preferences);
        fallback.fallbackReason = 'AI unavailable';
        return fallback;
    }
}

// UNIFIED RECOMMENDATION ROUTER
async function getRecommendation(preferences, forceMethod = null) {
    const useAI = FEATURE_FLAGS.USE_AI_RECOMMENDATION;

    console.log(`📊 Using ${useAI ? 'AI-POWERED' : 'RULE-BASED'} recommendation`);

    if (useAI) {
        return await getAIRecommendation(preferences);
    } else {
        return getRuleBasedRecommendation(preferences);
    }
}

// API ENDPOINTS

// Main recommendation endpoint
app.post('/api/recommend', async (req, res) => {
    try {
        const preferences = req.body;

        // Validate input
        if (!preferences.budget || !preferences.useCase || !preferences.style || 
            !preferences.noiseCancellation || !preferences.connectivity) {
            return res.status(400).json({ error: 'All preferences are required' });
        }

        const recommendation = await getRecommendation(preferences);

        // Simulate processing delay for better UX
        setTimeout(() => {
            res.json(recommendation);
        }, 1500);

    } catch (error) {
        console.error('Error processing recommendation:', error);
        res.status(500).json({ 
            error: 'Failed to process recommendation',
            message: error.message 
        });
    }
});

// Feature flag status endpoint
app.get('/api/config', (req, res) => {
    res.json({
        aiEnabled: FEATURE_FLAGS.USE_AI_RECOMMENDATION,
        recommendationMethod: FEATURE_FLAGS.USE_AI_RECOMMENDATION ? 'ai-powered' : 'rule-based'
    });
});

// Serve frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🎧 Smart Headphone Recommender running on http://localhost:${PORT}`);
    console.log(`📍 Mode: ${FEATURE_FLAGS.USE_AI_RECOMMENDATION ? 'AI-Powered ✨' : 'Rule-Based 📐'}`);
});
