/**
 * UI Controller
 * Handles all DOM manipulation and visual updates
 */

const UI = {
    // Cache DOM elements
    elements: {
        form: null,
        submitBtn: null,
        loadingSpinner: null,
        resultSection: null,
        productCard: null,
        resetBtn: null,
        errorMessage: null,
        methodBadge: null
    },

    /**
     * Initialize and cache DOM elements
     */
    init() {
        this.elements.form = document.getElementById('preferenceForm');
        this.elements.submitBtn = document.getElementById('submitBtn');
        this.elements.loadingSpinner = document.getElementById('loadingSpinner');
        this.elements.resultSection = document.getElementById('resultSection');
        this.elements.productCard = document.getElementById('productCard');
        this.elements.resetBtn = document.getElementById('resetBtn');
        this.elements.errorMessage = document.getElementById('errorMessage');
        this.elements.methodBadge = document.getElementById('methodBadge');
    },

    /**
     * Update the method badge (AI or Rule-Based)
     */
    updateMethodBadge(config) {
        const badge = this.elements.methodBadge;
        const text = config.aiEnabled ? '🤖 AI-Powered Mode' : '📐 Rule-Based Mode';
        badge.textContent = text;
    },

    /**
     * Show loading spinner
     */
    showLoading() {
        this.elements.form.style.display = 'none';
        this.elements.loadingSpinner.classList.add('active');
        this.elements.resultSection.classList.remove('active');
        this.hideError();
    },

    /**
     * Hide loading spinner
     */
    hideLoading() {
        this.elements.loadingSpinner.classList.remove('active');
    },

    /**
     * Display recommendation result
     */
    displayResult(data) {
        const { product, matchScore, method, reasoning, fallbackReason } = data;
        
        // Get method display config
        const methodConfig = CONFIG.METHOD_DISPLAY[method] || CONFIG.METHOD_DISPLAY['rule-based'];
        
        // Build features HTML
        const featuresHTML = product.features
            .map(feature => `<li>${feature}</li>`)
            .join('');

        // Build reasoning section if available
        const reasoningHTML = reasoning ? 
            `<div class="product-reasoning">💡 ${reasoning}</div>` : '';

        // Build fallback warning if applicable
        const fallbackHTML = fallbackReason ? 
            `<div class="fallback-warning">⚠️ ${fallbackReason}</div>` : '';

        // Populate product card
        this.elements.productCard.innerHTML = `
            <h2 class="product-name">${product.name}</h2>
            <div class="product-price">$${product.price}</div>
            <p class="product-description">${product.description}</p>
            ${reasoningHTML}
            <ul class="feature-list">
                ${featuresHTML}
            </ul>
            <div class="confidence-badge">
                ${matchScore}% Match for Your Preferences
            </div>
            <div class="recommendation-method-badge" style="background: ${methodConfig.color};">
                ${methodConfig.icon} ${methodConfig.label} Recommendation
            </div>
            ${fallbackHTML}
        `;

        this.hideLoading();
        this.elements.resultSection.classList.add('active');
    },

    /**
     * Show error message
     */
    showError(message) {
        this.elements.errorMessage.textContent = message;
        this.elements.errorMessage.classList.add('active');
        this.hideLoading();
        this.elements.form.style.display = 'flex';

        // Auto-hide error after 5 seconds
        setTimeout(() => {
            this.hideError();
        }, CONFIG.UI.ERROR_DISPLAY_TIME);
    },

    /**
     * Hide error message
     */
    hideError() {
        this.elements.errorMessage.classList.remove('active');
    },

    /**
     * Reset form to initial state
     */
    resetForm() {
        this.elements.form.reset();
        this.elements.form.style.display = 'flex';
        this.elements.resultSection.classList.remove('active');
        this.hideError();
    },

    /**
     * Disable/enable form submission
     */
    setFormEnabled(enabled) {
        this.elements.submitBtn.disabled = !enabled;
        
        // Disable all form inputs
        const inputs = this.elements.form.querySelectorAll('select');
        inputs.forEach(input => {
            input.disabled = !enabled;
        });
    },

    /**
     * Get form data as object
     */
    getFormData() {
        const formData = new FormData(this.elements.form);
        const preferences = {};
        
        for (const [key, value] of formData.entries()) {
            preferences[key] = value;
        }
        
        return preferences;
    },

    /**
     * Validate form data
     */
    validateFormData(preferences) {
        const requiredFields = ['budget', 'useCase', 'style', 'noiseCancellation', 'connectivity'];
        
        for (const field of requiredFields) {
            if (!preferences[field]) {
                return {
                    valid: false,
                    message: CONFIG.VALIDATION.ALL_FIELDS_REQUIRED
                };
            }
        }
        
        return { valid: true };
    }
};

// Make UI globally available
window.UI = UI;
