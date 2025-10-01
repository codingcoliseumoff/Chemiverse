// Initialization Script for Chemiverse - Ensures proper loading order
class ChemiverseInitializer {
    constructor() {
        this.initializationAttempts = 0;
        this.maxAttempts = 20;
        this.checkInterval = 250; // ms
        
        this.requiredComponents = [
            'chemicalDB',
            'gameEngine',
            'uiController'
        ];
        
        this.optionalComponents = [
            // Optional components can be added here
        ];
        
        this.startInitialization();
    }

    startInitialization() {
        console.log('🚀 Starting Chemiverse initialization...');
        this.checkAndInitialize();
    }

    async checkAndInitialize() {
        this.initializationAttempts++;
        
        try {
            // Check if all required components are loaded
            const missingRequired = this.requiredComponents.filter(comp => !window[comp]);
            
            if (missingRequired.length > 0) {
                if (this.initializationAttempts >= this.maxAttempts) {
                    this.showInitializationError(`Missing required components: ${missingRequired.join(', ')}`);
                    return;
                }
                
                console.log(`⏳ Waiting for components: ${missingRequired.join(', ')} (attempt ${this.initializationAttempts}/${this.maxAttempts})`);
                setTimeout(() => this.checkAndInitialize(), this.checkInterval);
                return;
            }

            // Check if chemicalDB is fully initialized
            if (window.chemicalDB && !window.chemicalDB.isInitialized) {
                if (this.initializationAttempts >= this.maxAttempts) {
                    this.showInitializationError('Chemical Database failed to initialize');
                    return;
                }
                
                console.log(`⏳ Waiting for Chemical Database initialization (attempt ${this.initializationAttempts}/${this.maxAttempts})`);
                setTimeout(() => this.checkAndInitialize(), this.checkInterval);
                return;
            }

            // All required components are ready
            console.log('✅ All required components loaded successfully');
            
            // Initialize optional components
            this.initializeOptionalComponents();
            
            // Mark as successfully initialized
            window.chemiverseInitialized = true;
            console.log('🎉 Chemiverse initialization complete!');
            
            // Dispatch initialization complete event
            document.dispatchEvent(new CustomEvent('chemiverseInitialized'));
            
        } catch (error) {
            console.error('❌ Initialization error:', error);
            this.showInitializationError(`Initialization failed: ${error.message}`);
        }
    }

    initializeOptionalComponents() {
        this.optionalComponents.forEach(comp => {
            if (window[comp]) {
                console.log(`✅ Optional component loaded: ${comp}`);
                
                // Initialize if it has an initialize method
                if (typeof window[comp].initialize === 'function') {
                    try {
                        window[comp].initialize();
                    } catch (error) {
                        console.warn(`⚠️ Failed to initialize ${comp}:`, error);
                    }
                }
            } else {
                console.log(`ℹ️ Optional component not found: ${comp}`);
            }
        });
    }

    showInitializationError(message) {
        console.error('❌ Chemiverse initialization failed:', message);
        
        // Create error overlay
        const errorOverlay = document.createElement('div');
        errorOverlay.id = 'initialization-error';
        errorOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.9);
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            font-family: 'Inter', sans-serif;
        `;
        
        errorOverlay.innerHTML = `
            <div style="text-align: center; max-width: 500px; padding: 2rem;">
                <div style="font-size: 4rem; margin-bottom: 1rem;">⚠️</div>
                <h2 style="margin-bottom: 1rem; color: #ff6b6b;">Initialization Error</h2>
                <p style="margin-bottom: 2rem; opacity: 0.9;">${message}</p>
                <button onclick="location.reload()" style="
                    background: #3b82f6;
                    color: white;
                    border: none;
                    padding: 0.75rem 1.5rem;
                    border-radius: 8px;
                    font-size: 1rem;
                    cursor: pointer;
                    margin-right: 1rem;
                ">Reload Page</button>
                <button onclick="this.parentElement.parentElement.remove()" style="
                    background: transparent;
                    color: white;
                    border: 1px solid rgba(255, 255, 255, 0.3);
                    padding: 0.75rem 1.5rem;
                    border-radius: 8px;
                    font-size: 1rem;
                    cursor: pointer;
                ">Continue Anyway</button>
            </div>
        `;
        
        document.body.appendChild(errorOverlay);
    }

    // Static method to check if Chemiverse is ready
    static isReady() {
        return window.chemiverseInitialized === true;
    }

    // Static method to wait for initialization
    static async waitForInitialization(timeout = 10000) {
        return new Promise((resolve, reject) => {
            if (ChemiverseInitializer.isReady()) {
                resolve();
                return;
            }

            const timeoutId = setTimeout(() => {
                document.removeEventListener('chemiverseInitialized', listener);
                reject(new Error('Initialization timeout'));
            }, timeout);

            const listener = () => {
                clearTimeout(timeoutId);
                document.removeEventListener('chemiverseInitialized', listener);
                resolve();
            };

            document.addEventListener('chemiverseInitialized', listener);
        });
    }
}

// Start initialization when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.chemiverseInitializer = new ChemiverseInitializer();
    });
} else {
    window.chemiverseInitializer = new ChemiverseInitializer();
}

// Export for use in other scripts
window.ChemiverseInitializer = ChemiverseInitializer;
