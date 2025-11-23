/**
 * API Service Layer
 * Handles all communication with the backend
 */

const API = {
    /**
     * Get current configuration (AI enabled or not)
     */
    async getConfig() {
        try {
            const response = await fetch(CONFIG.API.CONFIG);
            if (!response.ok) {
                throw new Error('Failed to fetch config');
            }
            return await response.json();
        } catch (error) {
            console.error('Config fetch error:', error);
            return {
                aiEnabled: false,
                recommendationMethod: 'rule-based'
            };
        }
    },

    /**
     * Get product recommendation based on preferences
     * @param {Object} preferences - User preferences object
     */
    async getRecommendation(preferences) {
        try {
            const response = await fetch(CONFIG.API.RECOMMEND, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(preferences)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to get recommendation');
            }

            return await response.json();
        } catch (error) {
            console.error('Recommendation error:', error);
            throw error;
        }
    },

};

// Make API globally available
window.API = API;
