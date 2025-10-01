// Main Application Entry Point for Chemiverse
class ChemiverseApp {
    constructor() {
        this.version = '1.0.0';
        this.initialized = false;
        
        // Initialize the app when DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.initialize();
            });
        } else {
            this.initialize();
        }
    }

    verifyComponents() {
        const requiredComponents = [
            'chemicalDB',
            'gameEngine', 
            'uiController'
        ];

        const missing = requiredComponents.filter(component => !window[component]);
        
        if (missing.length > 0) {
            throw new Error(`Missing required components: ${missing.join(', ')}`);
        }

        // Wait for chemicalDB to be fully initialized
        if (window.chemicalDB && !window.chemicalDB.isInitialized) {
            console.log('⏳ Waiting for Chemical Database to initialize...');
            return false; // Return false to retry later
        }

        return true;
    }

    async initialize() {
        if (this.initialized) return;
        
        console.log('🧪 Initializing Chemiverse v' + this.version);
        
        // Retry initialization until all components are ready
        for (let attempts = 0; attempts < 10; attempts++) {
            try {
                if (this.verifyComponents()) {
                    // Initialize keyboard shortcuts
                    this.setupKeyboardShortcuts();
                    
                    // Setup additional UI enhancements
                    this.setupUIEnhancements();
                    
                    // Show welcome message for new players
                    this.showWelcomeMessage();
                    
                    this.initialized = true;
                    console.log('✅ Chemiverse initialized successfully!');
                    return;
                }
                
                // Wait a bit before retrying
                await new Promise(resolve => setTimeout(resolve, 500));
                
            } catch (error) {
                if (attempts === 9) {
                    console.error('❌ Failed to initialize Chemiverse after 10 attempts:', error);
                    this.showErrorMessage('Failed to initialize the game. Please refresh the page.');
                    return;
                }
            }
        }
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Prevent shortcuts when typing in inputs
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                return;
            }

            // Check if required components exist before using them
            if (!window.gameEngine || !window.uiController) {
                return;
            }

            switch (e.key.toLowerCase()) {
                case 'r':
                    // React shortcut
                    if (window.gameEngine.canPerformReaction && window.gameEngine.canPerformReaction()) {
                        if (window.uiController.performReaction) {
                            window.uiController.performReaction();
                        }
                    }
                    break;
                
                case 'c':
                    // Chemidex shortcut
                    if (window.uiController.showChemidex) {
                        window.uiController.showChemidex();
                    }
                    break;
                
                case 'escape':
                    // Close modals
                    if (window.uiController.hideChemidex) {
                        window.uiController.hideChemidex();
                    }
                    break;
                
                case 's':
                    // Show stats
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        if (window.gameEngine.saveGame) {
                            window.gameEngine.saveGame();
                        }
                        if (window.uiController.showNotification) {
                            window.uiController.showNotification('Game saved!');
                        }
                    } else {
                        if (window.uiController.showStats) {
                            window.uiController.showStats();
                        }
                    }
                    break;
                
                case '1':
                case '2':
                case '3':
                    // Clear reaction slots
                    const slotNum = parseInt(e.key);
                    if (slotNum <= 2 && window.uiController.clearSlot) {
                        const slotId = slotNum === 1 ? 'slot1' : 'slot2';
                        window.uiController.clearSlot(slotId);
                    }
                    break;
                
                case 'h':
                    // Toggle heat condition
                    this.toggleCondition('heat');
                    break;
                
                case 'p':
                    // Toggle pressure condition
                    this.toggleCondition('pressure');
                    break;
                
                case 't':
                    // Toggle catalyst condition
                    this.toggleCondition('catalyst');
                    break;
                
                case 'e':
                    // Open element selector / periodic table
                    if (document.getElementById('element-selector-modal')) {
                        if (window.uiController.hideElementSelector) {
                            window.uiController.hideElementSelector();
                        }
                    } else {
                        if (window.uiController.showElementSelector) {
                            window.uiController.showElementSelector();
                        }
                    }
                    break;
                
                case 'f':
                    // Focus search in periodic table if open
                    const periodicSearch = document.getElementById('periodic-search');
                    if (periodicSearch) {
                        periodicSearch.focus();
                    }
                    break;
            }
        });
    }

    toggleCondition(condition) {
        const btn = document.querySelector(`[data-condition="${condition}"]`);
        if (btn) {
            btn.click();
        }
    }

    setupUIEnhancements() {
        // Add loading states
        this.addLoadingStates();
        
        // Add particle effects
        this.addParticleEffects();
        
        // Add responsive touch support
        this.addTouchSupport();
        
        // Add performance monitoring
        this.addPerformanceMonitoring();
    }

    addLoadingStates() {
        // Add loading animation to react button
        const reactBtn = document.getElementById('react-btn');
        const originalText = reactBtn.textContent;
        
        reactBtn.addEventListener('click', () => {
            reactBtn.textContent = '⚗️ Reacting...';
            reactBtn.disabled = true;
            
            setTimeout(() => {
                reactBtn.textContent = originalText;
                reactBtn.disabled = !window.gameEngine.canPerformReaction();
            }, 1000);
        });
    }

    addParticleEffects() {
        // Create floating particles in the background
        const particleContainer = document.createElement('div');
        particleContainer.className = 'particle-container';
        particleContainer.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: -1;
            overflow: hidden;
        `;
        
        document.body.appendChild(particleContainer);
        
        // Create floating particles
        for (let i = 0; i < 20; i++) {
            this.createFloatingParticle(particleContainer);
        }
    }

    createFloatingParticle(container) {
        const particle = document.createElement('div');
        particle.className = 'floating-particle';
        
        const symbols = ['⚛️', '🧪', '⚗️', '🔬', '💫', '✨'];
        particle.textContent = symbols[Math.floor(Math.random() * symbols.length)];
        
        particle.style.cssText = `
            position: absolute;
            font-size: ${Math.random() * 20 + 10}px;
            opacity: ${Math.random() * 0.3 + 0.1};
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation: float ${Math.random() * 20 + 10}s infinite linear;
        `;
        
        container.appendChild(particle);
        
        // Remove and recreate particle after animation
        setTimeout(() => {
            if (particle.parentNode) {
                particle.parentNode.removeChild(particle);
                this.createFloatingParticle(container);
            }
        }, (Math.random() * 20 + 10) * 1000);
    }

    addTouchSupport() {
        // Add touch support for mobile devices
        if ('ontouchstart' in window) {
            document.body.classList.add('touch-device');
            
            // Add touch feedback to buttons
            document.querySelectorAll('button, .element-icon').forEach(element => {
                element.addEventListener('touchstart', () => {
                    element.classList.add('touch-active');
                });
                
                element.addEventListener('touchend', () => {
                    setTimeout(() => {
                        element.classList.remove('touch-active');
                    }, 150);
                });
            });
        }
    }

    addPerformanceMonitoring() {
        // Monitor performance and show warnings if needed
        let frameCount = 0;
        let lastTime = performance.now();
        
        const checkPerformance = () => {
            frameCount++;
            const currentTime = performance.now();
            
            if (currentTime - lastTime >= 1000) {
                const fps = Math.round((frameCount * 1000) / (currentTime - lastTime));
                
                if (fps < 30) {
                    console.warn('⚠️ Low FPS detected:', fps);
                    // Could reduce particle count or disable animations
                }
                
                frameCount = 0;
                lastTime = currentTime;
            }
            
            requestAnimationFrame(checkPerformance);
        };
        
        requestAnimationFrame(checkPerformance);
    }

    showWelcomeMessage() {
        // Check if this is a first-time player
        const hasPlayed = localStorage.getItem('chemiverse-has-played');
        
        if (!hasPlayed) {
            setTimeout(() => {
                const welcomeMessage = `
                    🧪 Welcome to Chemiverse! 🧪
                    
                    Drag elements from your inventory into the reaction slots and press React to discover new molecules!
                    
                    Tips:
                    • Try combining Hydrogen (H) and Oxygen (O)
                    • Use conditions like Heat 🔥 for special reactions
                    • Press 'C' to open your Chemidex
                    • Press 'E' to open Element Selector/Periodic Table
                    • Press 'F' to search elements in periodic table
                    • Press 'R' to react quickly
                    
                    Have fun exploring chemistry!
                `;
                
                // Safely show notification if uiController exists
                if (window.uiController && typeof window.uiController.showNotification === 'function') {
                    window.uiController.showNotification(welcomeMessage, 'info');
                } else {
                    console.log('Welcome to Chemiverse! Check the console for tips.');
                }
                localStorage.setItem('chemiverse-has-played', 'true');
            }, 1000);
        }
    }

    showErrorMessage(message) {
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #ff4757;
            color: white;
            padding: 2rem;
            border-radius: 10px;
            text-align: center;
            z-index: 9999;
            max-width: 400px;
        `;
        
        errorDiv.innerHTML = `
            <h3>⚠️ Error</h3>
            <p>${message}</p>
            <button onclick="location.reload()" style="
                background: white;
                color: #ff4757;
                border: none;
                padding: 0.5rem 1rem;
                border-radius: 5px;
                margin-top: 1rem;
                cursor: pointer;
            ">Reload Page</button>
        `;
        
        document.body.appendChild(errorDiv);
    }

    // Public API methods
    getVersion() {
        return this.version;
    }

    getGameStats() {
        return window.gameEngine.getGameStats();
    }

    exportSave() {
        const gameState = {
            version: this.version,
            timestamp: new Date().toISOString(),
            discoveredItems: Array.from(window.gameEngine.discoveredItems),
            inventory: Array.from(window.gameEngine.inventory.entries()),
            currentLab: window.gameEngine.currentLab
        };
        
        const saveData = JSON.stringify(gameState, null, 2);
        const blob = new Blob([saveData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `chemiverse-save-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        
        URL.revokeObjectURL(url);
    }

    resetGame() {
        if (confirm('Are you sure you want to reset your progress? This cannot be undone!')) {
            localStorage.removeItem('chemiverse-save');
            localStorage.removeItem('chemiverse-has-played');
            location.reload();
        }
    }
}

// Add floating particle animation CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes float {
        0% {
            transform: translateY(100vh) rotate(0deg);
        }
        100% {
            transform: translateY(-100px) rotate(360deg);
        }
    }
    
    .touch-active {
        transform: scale(0.95) !important;
        opacity: 0.8 !important;
    }
    
    .count-badge {
        position: absolute;
        top: -5px;
        right: -5px;
        background: #ff6b6b;
        color: white;
        border-radius: 50%;
        width: 20px;
        height: 20px;
        font-size: 0.7rem;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
    }
`;
document.head.appendChild(style);

// Initialize the application
window.chemiverseApp = new ChemiverseApp();

// Expose useful functions to global scope for debugging
window.chemiverse = {
    version: () => window.chemiverseApp.getVersion(),
    stats: () => window.chemiverseApp.getGameStats(),
    export: () => window.chemiverseApp.exportSave(),
    reset: () => window.chemiverseApp.resetGame(),
    discover: (itemId) => {
        window.gameEngine.discoveredItems.add(itemId);
        window.chemicalDB.unlockItem(itemId);
        window.uiController.updateUI();
    },
    // Debug functions for testing
    getAllElements: () => {
        const elements = window.chemicalAPI.getAllElements();
        console.log(`📊 Total elements loaded: ${elements.length}`);
        console.log('Elements:', elements.map(e => `${e.symbol} (${e.name})`));
        return elements;
    },
    testPeriodicTable: () => {
        const elements = window.chemicalAPI.getAllElements();
        const expectedCount = 118;
        console.log(`🧪 Periodic Table Test:`);
        console.log(`Expected: ${expectedCount} elements`);
        console.log(`Found: ${elements.length} elements`);
        console.log(`Status: ${elements.length === expectedCount ? '✅ PASS' : '❌ FAIL'}`);
        
        // Test some specific elements
        const testElements = ['H', 'He', 'Li', 'Og', 'Ts', 'Mc'];
        testElements.forEach(symbol => {
            const element = elements.find(e => e.symbol === symbol);
            console.log(`${symbol}: ${element ? '✅ Found' : '❌ Missing'} ${element ? `(${element.name})` : ''}`);
        });
        
        return elements.length === expectedCount;
    },
    unlockAllElements: () => {
        const elements = window.chemicalAPI.getAllElements();
        elements.forEach(element => {
            window.chemicalDB.unlockElement(element.symbol);
        });
        window.uiController.updateUI();
        console.log(`🔓 Unlocked all ${elements.length} elements!`);
    }
};
