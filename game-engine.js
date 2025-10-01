// Game Engine for Chemiverse
class GameEngine {
    constructor() {
        this.discoveredItems = new Set();
        this.inventory = new Map();
        this.currentLab = 'basic';
        this.activeConditions = new Set();
        this.reactionSlots = [];
        this.maxSlots = 6; // Maximum number of reaction slots allowed
        
        // Initialize with 2 default slots
        this.addReactionSlot();
        this.addReactionSlot();
        
        // Initialize with starting elements
        this.initializeGame();
    }

    initializeGame() {
        const startingElements = window.chemicalDB.getStartingElements();
        startingElements.forEach(element => {
            this.addToInventory(element.id, element);
            this.discoveredItems.add(element.id);
        });
    }

    // Add item to inventory
    addToInventory(itemId, item) {
        if (this.inventory.has(itemId)) {
            this.inventory.get(itemId).count += 1;
        } else {
            this.inventory.set(itemId, {
                ...item,
                count: 1
            });
        }
    }

    // Get inventory as array
    getInventoryArray() {
        return Array.from(this.inventory.values());
    }

    // Add a new reaction slot
    addReactionSlot() {
        if (this.reactionSlots.length >= this.maxSlots) {
            return false;
        }
        
        this.reactionSlots.push(null);
        return true;
    }

    // Remove the last reaction slot
    removeReactionSlot() {
        if (this.reactionSlots.length <= 2) {
            return false; // Keep minimum of 2 slots
        }
        
        this.reactionSlots.pop();
        return true;
    }

    // Get number of reaction slots
    getSlotCount() {
        return this.reactionSlots.length;
    }

    // Place item in reaction slot
    placeInSlot(slotIndex, itemId) {
        const item = this.inventory.get(itemId);
        if (!item || slotIndex >= this.reactionSlots.length) return false;

        this.reactionSlots[slotIndex] = {
            id: itemId,
            ...item
        };
        return true;
    }

    // Remove item from reaction slot
    removeFromSlot(slotIndex) {
        if (slotIndex < this.reactionSlots.length) {
            this.reactionSlots[slotIndex] = null;
        }
    }

    // Clear all reaction slots
    clearReactionSlots() {
        for (let i = 0; i < this.reactionSlots.length; i++) {
            this.reactionSlots[i] = null;
        }
    }

    // Toggle condition
    toggleCondition(condition) {
        if (this.activeConditions.has(condition)) {
            this.activeConditions.delete(condition);
        } else {
            this.activeConditions.add(condition);
        }
    }

    // Check if reaction is possible
    canPerformReaction() {
        const filledSlots = this.reactionSlots.filter(slot => slot !== null);
        return filledSlots.length >= 2;
    }

    // Perform reaction
    performReaction() {
        if (!this.canPerformReaction()) {
            return { success: false, message: "Need two elements to react!" };
        }

        const filledSlots = this.reactionSlots.filter(slot => slot !== null);
        const reactants = filledSlots.map(slot => slot.symbol || slot.id);

        const conditions = Array.from(this.activeConditions);
        const reactionResult = window.chemicalDB.react(reactants, conditions);

        if (!reactionResult) {
            return { 
                success: false, 
                message: this.getFailureMessage(reactants, conditions)
            };
        }

        // Process successful reaction
        const newDiscoveries = [];
        reactionResult.products.forEach(product => {
            // Add to inventory
            this.addToInventory(product.id, product);
            
            // Check if it's a new discovery
            if (!this.discoveredItems.has(product.id)) {
                this.discoveredItems.add(product.id);
                newDiscoveries.push(product);
                
                // Unlock the item in the database
                window.chemicalDB.unlockItem(product.id);
            }
        });

        // Clear reaction slots
        this.clearReactionSlots();

        return {
            success: true,
            products: reactionResult.products,
            newDiscoveries: newDiscoveries,
            isEasterEgg: reactionResult.isEasterEgg,
            message: this.getSuccessMessage(reactionResult.products, reactionResult.isEasterEgg)
        };
    }

    // Get failure message
    getFailureMessage(reactants, conditions) {
        const messages = [
            "These elements don't want to react!",
            "No reaction occurred. Try different conditions?",
            "The elements just stared at each other awkwardly.",
            "Maybe they need some encouragement? Try heat or pressure!",
            "Chemistry is hard. Even for elements.",
            "Not every combination works. That's what makes discoveries special!"
        ];
        
        return messages[Math.floor(Math.random() * messages.length)];
    }

    // Get success message
    getSuccessMessage(products, isEasterEgg) {
        if (isEasterEgg) {
            return "🎉 Amazing! You discovered something extraordinary!";
        }
        
        const messages = [
            "Excellent! A successful reaction!",
            "Chemistry magic happened!",
            "The elements combined beautifully!",
            "Science for the win!",
            "Another step closer to understanding the universe!"
        ];
        
        return messages[Math.floor(Math.random() * messages.length)];
    }

    // Get discovered items for Chemidex
    getDiscoveredItems() {
        const allItems = window.chemicalDB.getAllItems();
        return Array.from(this.discoveredItems).map(itemId => ({
            id: itemId,
            ...allItems[itemId]
        }));
    }

    // Get all items for Chemidex (including locked ones)
    getAllItemsForChemidex() {
        const allItems = window.chemicalDB.getAllItems();
        return Object.entries(allItems).map(([id, item]) => ({
            id,
            ...item,
            discovered: this.discoveredItems.has(id)
        }));
    }

    // Check and update available labs
    updateAvailableLabs() {
        const discoveredItemsArray = Array.from(this.discoveredItems);
        return window.chemicalDB.getUnlockedLabs(discoveredItemsArray);
    }

    // Switch lab
    switchLab(labId) {
        const availableLabs = this.updateAvailableLabs();
        if (availableLabs.includes(labId)) {
            this.currentLab = labId;
            return true;
        }
        return false;
    }

    // Get current lab info
    getCurrentLabInfo() {
        const labInfo = {
            'basic': {
                name: '🧪 Basic Lab',
                description: 'Start your chemistry journey with fundamental elements and simple reactions.',
                theme: 'basic'
            },
            'earth-lab': {
                name: '🌍 Earth Lab',
                description: 'Explore biological molecules and natural processes.',
                theme: 'earth'
            },
            'industrial-lab': {
                name: '🏭 Industrial Lab',
                description: 'Create synthetic materials and industrial compounds.',
                theme: 'industrial'
            },
            'cosmic-lab': {
                name: '🌌 Cosmic Lab',
                description: 'Venture into stellar nucleosynthesis and exotic matter.',
                theme: 'cosmic'
            }
        };
        
        return labInfo[this.currentLab] || labInfo.basic;
    }

    // Save game state to localStorage
    saveGame() {
        const gameState = {
            discoveredItems: Array.from(this.discoveredItems),
            inventory: Array.from(this.inventory.entries()),
            currentLab: this.currentLab,
            activeConditions: Array.from(this.activeConditions),
            reactionSlots: this.reactionSlots,
            slotCount: this.reactionSlots.length
        };
        
        localStorage.setItem('chemiverse-save', JSON.stringify(gameState));
    }

    // Load game state from localStorage
    loadGame() {
        const savedState = localStorage.getItem('chemiverse-save');
        if (!savedState) return false;

        try {
            const gameState = JSON.parse(savedState);
            
            this.discoveredItems = new Set(gameState.discoveredItems);
            this.inventory = new Map(gameState.inventory);
            this.currentLab = gameState.currentLab || 'basic';
            this.activeConditions = new Set(gameState.activeConditions || []);
            
            // Load reaction slots if available
            if (gameState.reactionSlots) {
                this.reactionSlots = gameState.reactionSlots;
            } else {
                // Fallback for old save format
                this.reactionSlots = [null, null];
            }
            
            // Update database unlock states
            gameState.discoveredItems.forEach(itemId => {
                window.chemicalDB.unlockItem(itemId);
            });
            
            return true;
        } catch (error) {
            console.error('Failed to load game:', error);
            return false;
        }
    }

    // Get game statistics
    getGameStats() {
        const allItems = window.chemicalDB.getAllItems();
        const totalItems = Object.keys(allItems).length;
        const discoveredCount = this.discoveredItems.size;
        
        return {
            discoveredCount,
            totalItems,
            completionPercentage: Math.round((discoveredCount / totalItems) * 100),
            currentLab: this.getCurrentLabInfo().name,
            inventorySize: this.inventory.size
        };
    }
}

// Create global game engine instance
window.gameEngine = new GameEngine();
