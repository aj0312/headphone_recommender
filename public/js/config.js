/**
 * Configuration Constants
 * Central place for all app configuration
 */

const CONFIG = {
    // API Endpoints
    API: {
        RECOMMEND: '/api/recommend',
        CONFIG: '/api/config'
    },

    // UI Settings
    UI: {
        LOADING_DELAY: 1500, // ms - matches server delay
        ERROR_DISPLAY_TIME: 5000, // ms
        ANIMATION_DURATION: 500 // ms
    },

    // Recommendation Methods
    METHODS: {
        AI: 'ai-powered',
        RULE_BASED: 'rule-based'
    },

    // Method Display Config
    METHOD_DISPLAY: {
        'ai-powered': {
            icon: '🤖',
            label: 'AI-Powered',
            color: '#10b981'
        },
        'rule-based': {
            icon: '📐',
            label: 'Rule-Based',
            color: '#3b82f6'
        }
    },

    // Form Validation Messages
    VALIDATION: {
        ALL_FIELDS_REQUIRED: 'Please fill in all preferences',
        NETWORK_ERROR: 'Network error. Please check your connection.',
        SERVER_ERROR: 'Server error. Please try again later.'
    }
};

// Make CONFIG globally available
window.CONFIG = CONFIG;
