/**
 * Main Application Controller
 * Orchestrates the application flow
 */

class App {
    constructor() {
        this.currentConfig = null;
    }

    /**
     * Initialize the application
     */
    async init() {
        console.log('🚀 Initializing Smart Headphone Recommender...');

        // Initialize UI
        UI.init();

        // Load initial configuration
        await this.loadConfig();

        // Attach event listeners
        this.attachEventListeners();

        console.log('✅ Application ready!');
    }

    /**
     * Load and display current configuration
     */
    async loadConfig() {
        try {
            this.currentConfig = await API.getConfig();
            UI.updateMethodBadge(this.currentConfig);
            console.log('📋 Config loaded:', this.currentConfig);
        } catch (error) {
            console.error('Failed to load config:', error);
            UI.updateMethodBadge({ aiEnabled: false });
        }
    }

    /**
     * Attach all event listeners
     */
    attachEventListeners() {
        // Form submission
        UI.elements.form.addEventListener('submit', (e) => this.handleFormSubmit(e));

        // Reset button
        UI.elements.resetBtn.addEventListener('click', () => this.handleReset());

        // Optional: Add keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // ESC key to reset
            if (e.key === 'Escape' && UI.elements.resultSection.classList.contains('active')) {
                this.handleReset();
            }
        });
    }

    /**
     * Handle form submission
     */
    async handleFormSubmit(event) {
        event.preventDefault();

        // Get form data
        const preferences = UI.getFormData();

        // Validate
        const validation = UI.validateFormData(preferences);
        if (!validation.valid) {
            UI.showError(validation.message);
            return;
        }

        // Show loading state
        UI.showLoading();
        UI.setFormEnabled(false);

        try {
            // Get recommendation
            const recommendation = await API.getRecommendation(preferences);

            // Display result
            UI.displayResult(recommendation);

            console.log('✅ Recommendation received:', recommendation);

        } catch (error) {
            console.error('❌ Error getting recommendation:', error);
            
            // Show appropriate error message
            const errorMessage = error.message === 'Failed to fetch' 
                ? CONFIG.VALIDATION.NETWORK_ERROR 
                : error.message || CONFIG.VALIDATION.SERVER_ERROR;
            
            UI.showError(errorMessage);
            UI.elements.form.style.display = 'flex';

        } finally {
            // Re-enable form
            UI.setFormEnabled(true);
        }
    }

    /**
     * Handle reset button click
     */
    handleReset() {
        console.log('🔄 Resetting form...');
        UI.resetForm();
    }

}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const app = new App();
    app.init();

    // Make app globally available for debugging
    window.app = app;
});
