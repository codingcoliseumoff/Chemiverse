// Enhanced Game Engine for Chemiverse with Dynamic Reactions
class GameEngine {
    constructor() {
        this.discoveredItems = new Set();
        this.inventory = new Map();
        // Lab system removed - always use basic lab
        this.activeConditions = new Set();
        this.reactionSlots = new Map(); // Dynamic slots with quantities
        this.nextSlotId = 1;
        this.isReacting = false;
        
        // Leveling System
        this.level = 1;
        this.experience = 0;
        this.totalExperience = 0;
        this.prestigeLevel = 0;
        this.achievements = new Set();
        this.reactionCount = 0;
        this.discoveryStreak = 0;
        this.maxDiscoveryStreak = 0;
        
        // Code redemption system
        this.redeemedCodes = new Set();
        
        // Rarity system
        this.raritySystem = new RaritySystem();
        
        // Quest system
        this.questSystem = new QuestSystem(this);
        
        // Initialize with starting elements
        this.initializeGame();
    }

    async initializeGame() {
        // Wait for chemical database to be ready
        if (window.chemicalDB) {
            // Wait for chemicalDB to be fully initialized
            for (let attempts = 0; attempts < 20; attempts++) {
                if (window.chemicalDB.isInitialized) {
                    await this.loadStartingElements();
                    return;
                }
                await new Promise(resolve => setTimeout(resolve, 250));
            }
            
            // Fallback if chemicalDB doesn't initialize
            console.warn('ChemicalDB not fully initialized, using fallback');
            this.loadFallbackStartingElements();
        } else {
            // Retry after a short delay
            setTimeout(() => this.initializeGame(), 100);
        }
    }

    loadFallbackStartingElements() {
        // Fallback starting elements when API fails
        const fallbackElements = [
            { id: 'H', name: 'Hydrogen', symbol: 'H', type: 'element', color: 'element-hydrogen' },
            { id: 'O', name: 'Oxygen', symbol: 'O', type: 'element', color: 'element-oxygen' },
            { id: 'C', name: 'Carbon', symbol: 'C', type: 'element', color: 'element-carbon' }
        ];
        
        fallbackElements.forEach(element => {
            this.addToInventory(element.id, element);
            this.discoveredItems.add(element.id);
        });
        
        // Initialize with two empty slots
        this.addReactionSlot();
        this.addReactionSlot();
    }

    // Load starting elements from chemical database
    async loadStartingElements() {
        try {
            const startingElements = window.chemicalDB.getStartingElements();
            startingElements.forEach(element => {
                this.addToInventory(element.id, element);
                this.discoveredItems.add(element.id);
            });
            
            // Initialize with two empty slots
            this.addReactionSlot();
            this.addReactionSlot();
            
        } catch (error) {
            console.warn('Failed to load starting elements:', error);
            this.loadFallbackStartingElements();
        }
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
    addReactionSlot(elementId = null, quantity = 1) {
        const slotId = `slot-${this.nextSlotId++}`;
        this.reactionSlots.set(slotId, {
            id: slotId,
            elementId: elementId,
            quantity: quantity,
            element: elementId ? this.inventory.get(elementId) : null
        });
        return slotId;
    }

    // Remove a reaction slot
    removeReactionSlot(slotId) {
        this.reactionSlots.delete(slotId);
    }

    // Add a new empty reaction box
    addReactionBox() {
        const maxSlots = 6;
        if (this.reactionSlots.size >= maxSlots) {
            return false;
        }
        this.addReactionSlot();
        return true;
    }

    // Remove the last reaction box
    removeReactionBox() {
        const minSlots = 2;
        if (this.reactionSlots.size <= minSlots) {
            return false;
        }
        
        // Get the last slot ID and remove it
        const slotIds = Array.from(this.reactionSlots.keys());
        const lastSlotId = slotIds[slotIds.length - 1];
        this.reactionSlots.delete(lastSlotId);
        return true;
    }

    // Reset to exactly 2 empty boxes
    resetReactionBoxes() {
        this.reactionSlots.clear();
        this.nextSlotId = 1;
        this.addReactionSlot();
        this.addReactionSlot();
    }

    // Update slot element
    updateSlotElement(slotId, elementId) {
        if (this.reactionSlots.has(slotId)) {
            const slot = this.reactionSlots.get(slotId);
            slot.elementId = elementId;
            slot.element = elementId ? this.inventory.get(elementId) : null;
            
            // Reset quantity to 1 when changing element
            if (elementId) {
                slot.quantity = 1;
            }
        }
    }

    // Update slot quantity
    updateSlotQuantity(slotId, quantity) {
        if (this.reactionSlots.has(slotId) && quantity > 0) {
            this.reactionSlots.get(slotId).quantity = quantity;
        }
    }

    // Clear all reaction slots
    clearReactionSlots() {
        for (const slot of this.reactionSlots.values()) {
            slot.elementId = null;
            slot.element = null;
            slot.quantity = 1;
        }
    }

    // Get filled reaction slots
    getFilledSlots() {
        return Array.from(this.reactionSlots.values()).filter(slot => slot.elementId);
    }

    // Get element counts for reaction
    getElementCounts() {
        const elementCounts = {};
        
        for (const slot of this.reactionSlots.values()) {
            if (slot.elementId) {
                const symbol = slot.element?.symbol || slot.elementId;
                elementCounts[symbol] = (elementCounts[symbol] || 0) + slot.quantity;
            }
        }
        
        return elementCounts;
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
        const filledSlots = this.getFilledSlots();
        return filledSlots.length >= 2 && !this.isReacting;
    }

    // Perform reaction
    async performReaction() {
        if (!this.canPerformReaction()) {
            return { success: false, message: "Need at least two elements to react!" };
        }

        this.isReacting = true;
        
        try {
            const elementCounts = this.getElementCounts();
            const conditions = Array.from(this.activeConditions);
            
            if (Object.keys(elementCounts).length === 0) {
                return { success: false, message: "No elements in reaction slots" };
            }
            
            // Use the enhanced chemical database
            const reactionResult = await window.chemicalDB.react(elementCounts, conditions);

            if (!reactionResult) {
                // Track XP for failed reaction (small learning bonus)
                const xpResult = this.trackReaction(false);
                
                return { 
                    success: false, 
                    message: this.getFailureMessage(elementCounts, conditions),
                    xpResult: xpResult,
                    levelProgress: this.getLevelProgress()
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
                }
            });

            // Track XP for successful reaction
            const isNewDiscovery = newDiscoveries.length > 0;
            const xpResult = this.trackReaction(true, isNewDiscovery, newDiscoveries);
            
            // Check quest progress
            if (window.questSystem) {
                const questUpdates = window.questSystem.checkQuestProgress('synthesis', {
                    products: reactionResult.products,
                    conditions: Array.from(this.activeConditions),
                    reactants: elementCounts,
                    totalReactions: this.reactionCount
                });
                
                // Update quest display if any quests were completed
                if (questUpdates.length > 0 && window.uiController) {
                    questUpdates.forEach(questId => {
                        const quest = window.questSystem.availableQuests.get(questId);
                        if (quest) {
                            window.uiController.showQuestComplete(quest);
                        }
                    });
                }
            }
            
            // Check for new discoveries and update quest system
            if (isNewDiscovery && window.questSystem) {
                window.questSystem.checkQuestProgress('discovery', {
                    newDiscoveries: newDiscoveries.length,
                    totalDiscoveries: this.discoveredItems.size
                });
                
                // Also check for element unlocks
                window.questSystem.checkQuestProgress('element_unlock', {
                    totalElements: window.chemicalDB?.unlockedElements?.size || 0
                });
            }

            // Clear reaction slots after successful reaction
            this.clearReactionSlots();
            
            // Save game state
            this.saveGame();

            return {
                success: true,
                message: reactionResult.isEasterEgg ? 
                    `Amazing! You discovered ${reactionResult.products[0].name}!` :
                    `Success! Created ${reactionResult.products[0].name}`,
                products: reactionResult.products,
                newDiscoveries: newDiscoveries,
                isEasterEgg: reactionResult.isEasterEgg,
                elementCounts: elementCounts,
                xpResult: xpResult,
                levelProgress: this.getLevelProgress()
            };

        } catch (error) {
            console.error('Reaction failed:', error);
            return {
                success: false,
                message: "Reaction failed due to an error. Please try again."
            };
        } finally {
            this.isReacting = false;
        }
    }

    // Get failure message
    getFailureMessage(elementCounts, conditions) {
        const elements = Object.keys(elementCounts);
        
        if (elements.length === 1) {
            return "You need at least two different elements to create a compound!";
        }
        
        const messages = [
            "These elements don't want to react under current conditions.",
            "No stable compound can be formed with this combination.",
            "Try adding different conditions like heat, pressure, or a catalyst.",
            "This combination doesn't form a known compound.",
            "The elements are being stubborn today. Try a different approach!",
            "Chemistry is complex - not every combination works!"
        ];
        
        return messages[Math.floor(Math.random() * messages.length)];
    }

    // Get success message
    getSuccessMessage(products, isEasterEgg) {
        if (isEasterEgg) {
            return "Incredible! You've discovered something extraordinary!";
        }
        
        const messages = [
            "Excellent! A successful chemical reaction!",
            "The elements combined perfectly!",
            "Science in action! Well done!",
            "Chemistry magic at work!",
            "Another successful synthesis!",
            "The periodic table smiles upon you!"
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
        const discoveredCompounds = window.chemicalDB.getDiscoveredCompounds();
        
        // Combine elements and discovered compounds
        const items = [];
        
        // Add elements
        Object.entries(allItems).forEach(([id, item]) => {
            if (item.type === 'element') {
                items.push({
                    id,
                    ...item,
                    discovered: this.discoveredItems.has(id)
                });
            }
        });
        
        // Add discovered compounds
        discoveredCompounds.forEach(compound => {
            items.push({
                ...compound,
                discovered: true
            });
        });
        
        return items;
    }

    // Check and update available labs based on player level
    updateAvailableLabs() {
        const unlockedLabs = ['basic']; // Basic lab is always available
        
        // Level-based lab unlocking
        if (this.level >= 7) {
            unlockedLabs.push('earth');
        }
        if (this.level >= 18) {
            unlockedLabs.push('industrial');
        }
        if (this.level >= 25) {
            unlockedLabs.push('biological');
        }
        if (this.level >= 35) {
            unlockedLabs.push('cosmic');
        }
        
        return unlockedLabs;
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
                name: 'Basic Lab',
                description: 'Start your chemistry journey with fundamental elements and simple reactions.',
                theme: 'basic'
            },
            'earth-lab': {
                name: 'Earth Lab',
                description: 'Explore biological molecules and natural processes.',
                theme: 'earth'
            },
            'industrial-lab': {
                name: 'Industrial Lab',
                description: 'Create synthetic materials and industrial compounds.',
                theme: 'industrial'
            },
            'cosmic-lab': {
                name: 'Cosmic Lab',
                description: 'Venture into stellar nucleosynthesis and exotic matter.',
                theme: 'cosmic'
            }
        };
        
        return labInfo[this.currentLab] || labInfo.basic;
    }

    // Get available elements (unlocked + discovered compounds)
    getAvailableElements() {
        const elements = window.chemicalDB.getUnlockedElements();
        const compounds = window.chemicalDB.getDiscoveredCompounds();
        
        return [...elements, ...compounds];
    }

    // Search for elements
    searchElements(query) {
        const available = this.getAvailableElements();
        const lowerQuery = query.toLowerCase();
        
        return available.filter(item => 
            item.name.toLowerCase().includes(lowerQuery) ||
            item.symbol?.toLowerCase().includes(lowerQuery) ||
            item.formula?.toLowerCase().includes(lowerQuery)
        );
    }

    // Unlock new elements based on discoveries
    checkElementUnlocks() {
        const unlockedCount = this.discoveredItems.size;
        const newUnlocks = [];
        
        // Progressive element unlocking based on discovery count
        const unlockThresholds = {
            5: ['N', 'F'],      // Unlock Nitrogen and Fluorine after 5 discoveries
            10: ['Na', 'Mg'],   // Unlock Sodium and Magnesium after 10 discoveries
            15: ['Al', 'Si'],   // Unlock Aluminum and Silicon after 15 discoveries
            20: ['P', 'S', 'Cl'], // Unlock Phosphorus, Sulfur, Chlorine after 20 discoveries
            30: ['K', 'Ca'],    // Unlock Potassium and Calcium after 30 discoveries
            40: ['Fe', 'Cu'],   // Unlock Iron and Copper after 40 discoveries
            50: ['Ag', 'Au']    // Unlock Silver and Gold after 50 discoveries
        };
        
        for (const [threshold, elements] of Object.entries(unlockThresholds)) {
            if (unlockedCount >= parseInt(threshold)) {
                elements.forEach(symbol => {
                    if (!window.chemicalDB.isElementUnlocked(symbol)) {
                        window.chemicalDB.unlockElement(symbol);
                        newUnlocks.push(symbol);
                    }
                });
            }
        }
        
        return newUnlocks;
    }

    // Save game state to localStorage
    saveGame() {
        const gameState = {
            discoveredItems: Array.from(this.discoveredItems),
            inventory: Array.from(this.inventory.entries()),
            currentLab: this.currentLab,
            activeConditions: Array.from(this.activeConditions),
            reactionSlots: Array.from(this.reactionSlots.entries()),
            nextSlotId: this.nextSlotId,
            // Leveling system data
            level: this.level,
            experience: this.experience,
            totalExperience: this.totalExperience,
            prestigeLevel: this.prestigeLevel,
            achievements: Array.from(this.achievements),
            reactionCount: this.reactionCount,
            discoveryStreak: this.discoveryStreak,
            maxDiscoveryStreak: this.maxDiscoveryStreak,
            redeemedCodes: Array.from(this.redeemedCodes)
        };
        
        localStorage.setItem('chemiverse-enhanced-save', JSON.stringify(gameState));
    }

    // Load game state from localStorage
    loadGame() {
        const savedState = localStorage.getItem('chemiverse-enhanced-save');
        if (!savedState) return false;

        try {
            const gameState = JSON.parse(savedState);
            
            this.discoveredItems = new Set(gameState.discoveredItems);
            this.inventory = new Map(gameState.inventory);
            this.currentLab = gameState.currentLab || 'basic';
            this.activeConditions = new Set(gameState.activeConditions || []);
            this.reactionSlots = new Map(gameState.reactionSlots || []);
            this.nextSlotId = gameState.nextSlotId || 1;
            
            // Load leveling system data
            this.level = gameState.level || 1;
            this.experience = gameState.experience || 0;
            this.totalExperience = gameState.totalExperience || 0;
            this.prestigeLevel = gameState.prestigeLevel || 0;
            this.achievements = new Set(gameState.achievements || []);
            this.reactionCount = gameState.reactionCount || 0;
            this.discoveryStreak = gameState.discoveryStreak || 0;
            this.maxDiscoveryStreak = gameState.maxDiscoveryStreak || 0;
            this.redeemedCodes = new Set(gameState.redeemedCodes || []);
            
            // Update database unlock states
            gameState.discoveredItems.forEach(itemId => {
                if (window.chemicalDB.elements && window.chemicalDB.elements[itemId]) {
                    window.chemicalDB.unlockElement(itemId);
                }
            });
            
            return true;
        } catch (error) {
            console.error('Failed to load game:', error);
            return false;
        }
    }

    // Get game statistics
    getGameStats() {
        const totalElements = Object.keys(window.chemicalDB.elements || {}).length;
        const totalCompounds = window.chemicalDB.compounds.size;
        const discoveredCount = this.discoveredItems.size;
        const reactionHistory = window.chemicalDB.getReactionHistory();
        
        return {
            discoveredCount,
            totalElements,
            totalCompounds,
            totalReactions: reactionHistory.length,
            completionPercentage: Math.round((discoveredCount / (totalElements + totalCompounds)) * 100),
            currentLab: this.getCurrentLabInfo().name,
            inventorySize: this.inventory.size,
            activeSlots: this.reactionSlots.size
        };
    }

    // Balance chemical equation (basic implementation)
    balanceEquation() {
        const elementCounts = this.getElementCounts();
        const elements = Object.keys(elementCounts);
        
        if (elements.length < 2) {
            return { balanced: false, message: "Need at least 2 elements to balance" };
        }
        
        // This is a simplified balancing - in a full implementation,
        // you would use more sophisticated algorithms
        const suggestions = [];
        
        // Check for common simple compounds
        if (elements.includes('H') && elements.includes('O')) {
            if (elementCounts['H'] === 2 && elementCounts['O'] === 1) {
                suggestions.push("Perfect! This makes H₂O (Water)");
            } else {
                suggestions.push("Try 2 Hydrogen + 1 Oxygen for Water (H₂O)");
            }
        }
        
        if (elements.includes('C') && elements.includes('O')) {
            if (elementCounts['C'] === 1 && elementCounts['O'] === 2) {
                suggestions.push("Perfect! This makes CO₂ (Carbon Dioxide)");
            } else {
                suggestions.push("Try 1 Carbon + 2 Oxygen for Carbon Dioxide (CO₂)");
            }
        }
        
        return {
            balanced: suggestions.length > 0,
            suggestions: suggestions
        };
    }

    // Additional methods needed by UI Controller
    canPerformReaction() {
        const filledSlots = this.getFilledSlots();
        return filledSlots.length >= 1 && !this.isReacting;
    }

    getAvailableElements() {
        if (!window.chemicalDB || !window.chemicalDB.isInitialized) {
            return [];
        }
        return window.chemicalDB.getUnlockedElements();
    }

    searchElements(query) {
        if (!window.chemicalDB || !window.chemicalDB.isInitialized) {
            return [];
        }
        
        const elements = window.chemicalDB.getUnlockedElements();
        if (!query) return elements;
        
        return elements.filter(element => 
            element.name.toLowerCase().includes(query.toLowerCase()) ||
            element.symbol.toLowerCase().includes(query.toLowerCase())
        );
    }

    toggleCondition(condition) {
        if (this.activeConditions.has(condition)) {
            this.activeConditions.delete(condition);
        } else {
            this.activeConditions.add(condition);
        }
    }

    checkElementUnlocks() {
        // Check if new elements should be unlocked based on discoveries
        const newUnlocks = [];
        const discoveredCount = this.discoveredItems.size;
        
        // Simple unlock logic - unlock more elements as you discover more
        if (discoveredCount >= 3 && !window.chemicalDB.isElementUnlocked('N')) {
            window.chemicalDB.unlockElement('N');
            newUnlocks.push('N');
        }
        
        if (discoveredCount >= 5 && !window.chemicalDB.isElementUnlocked('Na')) {
            window.chemicalDB.unlockElement('Na');
            newUnlocks.push('Na');
        }
        
        return newUnlocks;
    }

    getAllItemsForChemidex() {
        const items = [];
        
        // Add elements
        if (window.chemicalDB && window.chemicalDB.elements) {
            Object.values(window.chemicalDB.elements).forEach(element => {
                items.push({
                    ...element,
                    discovered: this.discoveredItems.has(element.id || element.symbol)
                });
            });
        }
        
        // Add discovered compounds
        if (window.chemicalDB && window.chemicalDB.compounds) {
            window.chemicalDB.compounds.forEach(compound => {
                items.push({
                    ...compound,
                    discovered: this.discoveredItems.has(compound.id)
                });
            });
        }
        
        return items;
    }

    switchLab(labId) {
        const availableLabs = window.chemicalDB ? window.chemicalDB.getUnlockedLabs() : ['basic'];
        if (availableLabs.includes(labId)) {
            this.currentLab = labId;
            return true;
        }
        return false;
    }

    getCurrentLabInfo() {
        const labInfo = {
            'basic': { name: 'Basic Lab', description: 'Start your chemistry journey' },
            'earth': { name: 'Earth Lab', description: 'Explore earthly compounds' },
            'industrial': { name: 'Industrial Lab', description: 'Industrial chemistry' },
            'biological': { name: 'Biological Lab', description: 'Study life and genetics' },
            'cosmic': { name: 'Cosmic Lab', description: 'Stellar chemistry' }
        };
        return labInfo[this.currentLab] || labInfo.basic;
    }

    // Get available labs for current level (duplicate method - using the one above)
    getAvailableLabs() {
        return this.updateAvailableLabs();
    }

    // Perform reaction with current slots
    async performReaction() {
        if (!this.canPerformReaction()) {
            return { success: false, message: "Cannot perform reaction right now" };
        }

        this.isReacting = true;
        
        try {
            const elementCounts = this.getElementCounts();
            const conditions = Array.from(this.activeConditions);
            
            if (Object.keys(elementCounts).length === 0) {
                return { success: false, message: "No elements in reaction slots" };
            }

            // Try lab-specific reactions first
            let result = await this.performLabReaction();
            
            // If no lab reaction, try chemical database
            if (!result) {
                result = await window.chemicalDB.react(elementCounts, conditions);
            }
            
            if (result && result.products.length > 0) {
                const newDiscoveries = [];
                
                // Add products to inventory and discoveries
                result.products.forEach(product => {
                    this.addToInventory(product.id, product);
                    
                    if (!this.discoveredItems.has(product.id)) {
                        this.discoveredItems.add(product.id);
                        newDiscoveries.push(product);
                    }
                });
                
                // Track XP for successful reaction
                const isNewDiscovery = newDiscoveries.length > 0;
                const xpResult = this.trackReaction(true, isNewDiscovery, result.isEasterEgg);
                
                // Check quest progress
                if (window.questSystem) {
                    const questUpdates = window.questSystem.checkQuestProgress('synthesis', {
                        products: result.products,
                        conditions: Array.from(this.activeConditions),
                        reactants: elementCounts,
                        totalReactions: this.reactionCount
                    });
                    
                    // Update quest display if any quests were completed
                    if (questUpdates.length > 0 && window.uiController) {
                        questUpdates.forEach(questId => {
                            const quest = window.questSystem.availableQuests.get(questId);
                            if (quest) {
                                window.uiController.showQuestComplete(quest);
                            }
                        });
                    }
                }
                
                // Check for new discoveries and update quest system
                if (isNewDiscovery && window.questSystem) {
                    window.questSystem.checkQuestProgress('discovery', {
                        newDiscoveries: newDiscoveries.length,
                        totalDiscoveries: this.discoveredItems.size
                    });
                    
                    // Also check for element unlocks
                    window.questSystem.checkQuestProgress('element_unlock', {
                        totalElements: window.chemicalDB?.unlockedElements?.size || 0
                    });
                }
                
                // Clear reaction slots after successful reaction
                this.clearReactionSlots();
                
                // Save game state
                this.saveGame();
                
                return {
                    success: true,
                    message: result.isEasterEgg ? 
                        `Amazing! You discovered ${result.products[0].name}!` :
                        `Success! Created ${result.products[0].name}`,
                    products: result.products,
                    newDiscoveries: newDiscoveries,
                    isEasterEgg: result.isEasterEgg,
                    xpResult: xpResult,
                    levelProgress: this.getLevelProgress()
                };
            } else {
                // Track XP for failed reaction (small learning bonus)
                const xpResult = this.trackReaction(false);
                
                return {
                    success: false,
                    message: "These elements don't react under current conditions. Try different combinations or conditions!",
                    xpResult: xpResult,
                    levelProgress: this.getLevelProgress()
                };
            }
            
        } catch (error) {
            console.error('Reaction error:', error);
            return {
                success: false,
                message: "An error occurred during the reaction"
            };
        } finally {
            this.isReacting = false;
        }
    }

    // ========================================
    // LEVELING SYSTEM METHODS
    // ========================================

    // Calculate XP required for next level
    getXPRequiredForLevel(level) {
        return Math.floor(100 * Math.pow(1.5, level - 1));
    }

    // Get current level progress
    getLevelProgress() {
        const currentLevelXP = this.getXPRequiredForLevel(this.level);
        const nextLevelXP = this.getXPRequiredForLevel(this.level + 1);
        const progressXP = this.experience;
        
        return {
            level: this.level,
            experience: this.experience,
            currentLevelXP,
            nextLevelXP,
            progressPercent: Math.floor((progressXP / nextLevelXP) * 100),
            xpToNext: nextLevelXP - progressXP,
            totalExperience: this.totalExperience,
            prestigeLevel: this.prestigeLevel
        };
    }

    // Award XP and handle level ups
    awardXP(amount, reason = 'Unknown') {
        this.experience += amount;
        this.totalExperience += amount;
        
        const leveledUp = this.checkLevelUp();
        
        if (leveledUp) {
            this.onLevelUp();
        }
        
        // Check for achievements
        this.checkAchievements();
        
        return {
            xpAwarded: amount,
            reason,
            leveledUp,
            newLevel: this.level,
            totalXP: this.totalExperience
        };
    }

    // Check if player should level up
    checkLevelUp() {
        const requiredXP = this.getXPRequiredForLevel(this.level + 1);
        
        if (this.experience >= requiredXP) {
            this.level++;
            this.experience -= requiredXP;
            return true;
        }
        
        return false;
    }

    // Handle level up rewards and notifications
    onLevelUp() {
        const rewards = this.getLevelRewards(this.level);
        
        // Update quest system for level up
        if (window.questSystem) {
            window.questSystem.checkQuestProgress('level_up', {
                level: this.level,
                totalExperience: this.totalExperience
            });
        }
        
        // Unlock new elements or labs based on level
        if (rewards.unlockedElements) {
            rewards.unlockedElements.forEach(element => {
                if (window.chemicalDB && window.chemicalDB.unlockElement) {
                    window.chemicalDB.unlockElement(element);
                }
            });
        }
        
        // Unlock new labs
        if (rewards.unlockedLab) {
            // Lab is automatically unlocked by the level-based system
            // Just need to notify the UI controller if it exists
            if (window.uiController && rewards.specialReward) {
                window.uiController.showNotification(rewards.specialReward, 'level-up', 5000);
            }
        }
        
        return rewards;
    }

    // Get rewards for reaching a specific level
    getLevelRewards(level) {
        const rewards = {
            level,
            unlockedElements: [],
            unlockedLab: null,
            specialReward: null,
            title: null
        };
        
        // Level-based rewards with lab integration
        const levelRewards = {
            2: { unlockedElements: ['N'], title: 'Novice Chemist' },
            3: { unlockedElements: ['F'], specialReward: 'Heat condition unlocked' },
            5: { unlockedElements: ['Na', 'Mg'], title: 'Apprentice Alchemist' },
            7: { unlockedLab: 'earth', specialReward: 'Earth Sciences Lab unlocked!' },
            10: { unlockedElements: ['Al', 'Si'], title: 'Chemical Engineer' },
            12: { unlockedElements: ['P', 'S'], specialReward: 'Pressure condition unlocked' },
            15: { unlockedElements: ['Cl', 'K'], title: 'Master Chemist' },
            18: { unlockedLab: 'industrial', specialReward: 'Industrial Engineering Lab unlocked!' },
            20: { unlockedElements: ['Ca', 'Fe'], title: 'Chemical Wizard' },
            25: { unlockedLab: 'biological', specialReward: 'Biological Research Lab unlocked!' },
            30: { unlockedElements: ['Ag', 'Au'], title: 'Legendary Alchemist' },
            35: { unlockedLab: 'cosmic', specialReward: 'Cosmic Research Lab unlocked!' },
            40: { prestigeLevel: 1, title: 'Prestige Master' },
            50: { unlockedElements: ['Pt', 'U'], title: 'Element Master' }
        };
        
        if (levelRewards[level]) {
            Object.assign(rewards, levelRewards[level]);
        }
        
        return rewards;
    }

    // Get current lab inventory (lab-specific elements)
    getCurrentLabInventory() {
        if (!window.labManager) return this.inventory;
        
        const labElements = window.labManager.getLabElements(this.currentLab);
        const labInventory = new Map();
        
        // Add lab-specific elements that are in inventory
        for (const [itemId, item] of this.inventory) {
            if (labElements.some(el => el.id === itemId || el === itemId)) {
                labInventory.set(itemId, item);
            }
        }
        
        // Add lab special items that aren't in regular inventory
        const lab = window.labManager.getLab(this.currentLab);
        if (lab && lab.specialItems) {
            lab.specialItems.forEach(specialItem => {
                if (!labInventory.has(specialItem.id)) {
                    // Add special items as available (not owned yet)
                    labInventory.set(specialItem.id, {
                        ...specialItem,
                        quantity: 0,
                        available: true
                    });
                }
            });
        }
        
        return labInventory;
    }

    // Check if we can perform lab-specific reactions
    async performLabReaction() {
        if (!window.labManager) return null;
        
        const labReactions = window.labManager.getLabReactions(this.currentLab);
        const elementCounts = this.getElementCounts();
        
        // Create reaction signature
        const reactants = Object.keys(elementCounts).sort().join('+');
        
        // Check for exact match in lab reactions
        if (labReactions[reactants]) {
            const products = labReactions[reactants];
            const result = {
                success: true,
                products: products.map(productId => {
                    const labElement = window.labManager.getLabElement(this.currentLab, productId);
                    return labElement || { id: productId, name: productId, symbol: productId };
                }),
                isLabReaction: true,
                labId: this.currentLab
            };
            
            return result;
        }
        
        return null;
    }

    // Switch to a different lab
    switchLab(labId) {
        if (!window.labManager) return false;
        
        const lab = window.labManager.getLab(labId);
        if (!lab) return false;
        
        // Check if lab is unlocked
        if (!window.labManager.isLabUnlocked(labId, this.level)) {
            return false;
        }
        
        this.currentLab = labId;
        
        // Apply lab theme
        window.labManager.applyLabTheme(labId);
        
        // Save game state
        this.saveGame();
        
        return true;
    }

    // Get current lab info
    getCurrentLabInfo() {
        if (!window.labManager) return { name: 'Basic Lab', description: 'Default chemistry lab' };
        
        const lab = window.labManager.getLab(this.currentLab);
        return lab || { name: 'Basic Lab', description: 'Default chemistry lab' };
    }

    // Get available labs for current level
    getAvailableLabs() {
        if (!window.labManager) return [{ id: 'basic', name: 'Basic Lab' }];
        
        return window.labManager.getUnlockedLabs(this.level);
    }

    // XP reward system for different actions
    getXPReward(action, context = {}) {
        const baseRewards = {
            'discovery': 50,
            'reaction_success': 10,
            'reaction_failure': 2,
            'first_discovery': 100,
            'rare_discovery': 150,
            'easter_egg': 200,
            'streak_bonus': 25,
            'perfect_reaction': 75,
            'lab_unlock': 300,
            'achievement': 100
        };
        
        let xp = baseRewards[action] || 5;
        
        // Apply multipliers based on context
        if (context.isRare) xp *= 1.5;
        if (context.streak > 5) xp += (context.streak - 5) * 5;
        if (context.difficulty) xp *= context.difficulty;
        if (this.prestigeLevel > 0) xp *= (1 + this.prestigeLevel * 0.1);
        
        return Math.floor(xp);
    }

    // Achievement system
    checkAchievements() {
        const newAchievements = [];
        
        const achievements = {
            'first_discovery': {
                condition: () => this.discoveredItems.size >= 1,
                name: 'First Steps',
                description: 'Make your first discovery',
                xp: 50
            },
            'ten_discoveries': {
                condition: () => this.discoveredItems.size >= 10,
                name: 'Curious Mind',
                description: 'Discover 10 different compounds',
                xp: 100
            },
            'fifty_reactions': {
                condition: () => this.reactionCount >= 50,
                name: 'Reaction Master',
                description: 'Perform 50 successful reactions',
                xp: 150
            },
            'streak_master': {
                condition: () => this.maxDiscoveryStreak >= 10,
                name: 'Streak Master',
                description: 'Achieve a 10-discovery streak',
                xp: 200
            },
            'level_ten': {
                condition: () => this.level >= 10,
                name: 'Rising Star',
                description: 'Reach level 10',
                xp: 250
            },
            'prestige_one': {
                condition: () => this.prestigeLevel >= 1,
                name: 'Prestige Pioneer',
                description: 'Reach your first prestige level',
                xp: 500
            }
        };
        
        for (const [id, achievement] of Object.entries(achievements)) {
            if (!this.achievements.has(id) && achievement.condition()) {
                this.achievements.add(id);
                newAchievements.push({
                    id,
                    ...achievement
                });
                this.awardXP(achievement.xp, `Achievement: ${achievement.name}`);
            }
        }
        
        return newAchievements;
    }

    // Update reaction tracking for XP system with rarity and quest integration
    trackReaction(success, isNewDiscovery = false, discoveredItems = []) {
        if (success) {
            this.reactionCount++;
            
            if (isNewDiscovery && discoveredItems.length > 0) {
                this.discoveryStreak++;
                this.maxDiscoveryStreak = Math.max(this.maxDiscoveryStreak, this.discoveryStreak);
                
                // Process each discovered item for rarity
                let totalXP = 0;
                let highestRarity = 'common';
                
                discoveredItems.forEach(item => {
                    const rarity = window.raritySystem?.getRarity(item.id) || 'common';
                    
                    // Track highest rarity for XP calculation
                    const rarityOrder = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
                    if (rarityOrder.indexOf(rarity) > rarityOrder.indexOf(highestRarity)) {
                        highestRarity = rarity;
                    }
                    
                    // Calculate XP based on rarity
                    const baseAction = rarity === 'common' ? 'discovery' : `${rarity}_discovery`;
                    const xp = this.getXPReward(baseAction, { 
                        rarity: rarity,
                        streak: this.discoveryStreak 
                    });
                    totalXP += xp;
                });
                
                return this.awardXP(totalXP, `New Discovery (${highestRarity})`);
            } else {
                this.discoveryStreak = 0;
                const xp = this.getXPReward('reaction_success');
                return this.awardXP(xp, 'Successful Reaction');
            }
        } else {
            this.discoveryStreak = 0;
            const xp = this.getXPReward('reaction_failure');
            return this.awardXP(xp, 'Learning Experience');
        }
    }

    // Prestige system
    canPrestige() {
        return this.level >= 40 && this.discoveredItems.size >= 100;
    }

    prestige() {
        if (!this.canPrestige()) return false;
        
        this.prestigeLevel++;
        this.level = 1;
        this.experience = 0;
        
        // Keep some progress but reset others
        // Keep: discoveries, total XP, achievements, prestige level
        // Reset: current level, current XP, reaction count, streaks
        this.reactionCount = 0;
        this.discoveryStreak = 0;
        
        // Award prestige bonus
        this.awardXP(1000, 'Prestige Bonus');
        
        return true;
    }

    // Get player stats for display
    getPlayerStats() {
        return {
            level: this.level,
            experience: this.experience,
            totalExperience: this.totalExperience,
            prestigeLevel: this.prestigeLevel,
            discoveries: this.discoveredItems.size,
            reactions: this.reactionCount,
            currentStreak: this.discoveryStreak,
            maxStreak: this.maxDiscoveryStreak,
            achievements: Array.from(this.achievements),
            progress: this.getLevelProgress(),
            canPrestige: this.canPrestige()
        };
    }

    // ========================================
    // CODE REDEMPTION SYSTEM
    // ========================================

    // Define available codes and their rewards
    getAvailableCodes() {
        return {
            'stupidchemistnilered244': {
                name: 'Master Chemist Boost',
                description: 'Grants XP equivalent to 100 levels',
                xpReward: this.calculateXPFor100Levels(),
                oneTimeUse: true,
                active: true
            }
        };
    }

    // Calculate XP needed for 100 levels
    calculateXPFor100Levels() {
        let totalXP = 0;
        for (let level = 1; level <= 100; level++) {
            totalXP += this.getXPRequiredForLevel(level);
        }
        return totalXP;
    }

    // Redeem a code
    redeemCode(code) {
        const normalizedCode = code.trim().toLowerCase();
        const availableCodes = this.getAvailableCodes();
        
        // Check if code exists
        if (!availableCodes[normalizedCode]) {
            return {
                success: false,
                message: 'Invalid code. Please check your code and try again.'
            };
        }

        const codeData = availableCodes[normalizedCode];

        // Check if code is active
        if (!codeData.active) {
            return {
                success: false,
                message: 'This code is no longer active.'
            };
        }

        // Check if code has already been redeemed (for one-time use codes)
        if (codeData.oneTimeUse && this.redeemedCodes.has(normalizedCode)) {
            return {
                success: false,
                message: 'This code has already been redeemed.'
            };
        }

        // Redeem the code
        if (codeData.oneTimeUse) {
            this.redeemedCodes.add(normalizedCode);
        }

        // Award the XP
        const xpResult = this.awardXP(codeData.xpReward, `Code: ${codeData.name}`);

        // Save game state
        this.saveGame();

        return {
            success: true,
            message: `Code redeemed successfully! You received ${codeData.xpReward.toLocaleString()} XP from "${codeData.name}".`,
            codeData: codeData,
            xpResult: xpResult,
            levelProgress: this.getLevelProgress()
        };
    }

    // Check if a code has been redeemed
    isCodeRedeemed(code) {
        return this.redeemedCodes.has(code.trim().toLowerCase());
    }

    // ========================================
    // RESET SYSTEM
    // ========================================

    // Full game reset to default state
    resetGame() {
        // Clear all saved data
        localStorage.removeItem('chemiverse-enhanced-save');
        localStorage.removeItem('chemiverse-quest-progress');
        localStorage.removeItem('chemiverse-has-played');
        localStorage.removeItem('chemiverse-player-title');
        localStorage.removeItem('chemiverse-all-conditions-unlocked');
        localStorage.removeItem('chemiverse-prestige-unlocked');
        localStorage.removeItem('chemiverse-quantum-lab-unlocked');
        
        // Reset all game state variables
        this.discoveredItems.clear();
        this.inventory.clear();
        this.currentLab = 'basic';
        this.activeConditions.clear();
        this.reactionSlots.clear();
        this.nextSlotId = 1;
        this.isReacting = false;
        
        // Reset leveling system
        this.level = 1;
        this.experience = 0;
        this.totalExperience = 0;
        this.prestigeLevel = 0;
        this.achievements.clear();
        this.reactionCount = 0;
        this.discoveryStreak = 0;
        this.maxDiscoveryStreak = 0;
        
        // Reset code redemption
        this.redeemedCodes.clear();
        
        // Reset quest system if available
        if (window.questSystem) {
            window.questSystem.resetQuests();
        }
        
        // Reset chemical database unlocks
        if (window.chemicalDB) {
            window.chemicalDB.resetUnlocks();
        }
        
        // Reinitialize starting state
        this.initializeGame();
        
        return {
            success: true,
            message: 'Game has been reset to default state. All progress has been cleared.'
        };
    }

    // Soft reset - keep discoveries but reset levels and inventory
    softReset() {
        // Keep: discoveredItems, achievements, totalExperience
        // Reset: level, experience, inventory, reactions, streaks
        
        this.level = 1;
        this.experience = 0;
        this.reactionCount = 0;
        this.discoveryStreak = 0;
        this.prestigeLevel = 0;
        
        // Clear inventory but keep a few starting elements
        this.inventory.clear();
        this.loadStartingElements();
        
        // Reset reaction slots
        this.reactionSlots.clear();
        this.nextSlotId = 1;
        this.addReactionSlot();
        this.addReactionSlot();
        
        // Reset conditions
        this.activeConditions.clear();
        
        // Save the new state
        this.saveGame();
        
        return {
            success: true,
            message: 'Soft reset complete. Discoveries preserved, but levels and inventory reset.'
        };
    }

    // Reset only inventory to starting elements
    resetInventory() {
        this.inventory.clear();
        this.loadStartingElements();
        this.saveGame();
        
        return {
            success: true,
            message: 'Inventory has been reset to starting elements.'
        };
    }

    // Reset only levels and experience
    resetLevels() {
        this.level = 1;
        this.experience = 0;
        this.reactionCount = 0;
        this.discoveryStreak = 0;
        this.achievements.clear();
        
        // Don't reset total experience or prestige level
        this.saveGame();
        
        return {
            success: true,
            message: 'Levels and experience have been reset.'
        };
    }

    // Get reset options for UI
    getResetOptions() {
        return [
            {
                id: 'full',
                name: 'Full Reset',
                description: 'Reset everything to default state (levels, inventory, discoveries, achievements)',
                warning: 'This will permanently delete ALL progress!',
                dangerous: true
            },
            {
                id: 'soft',
                name: 'Soft Reset',
                description: 'Reset levels and inventory but keep discoveries and achievements',
                warning: 'This will reset your level and inventory',
                dangerous: false
            },
            {
                id: 'inventory',
                name: 'Reset Inventory',
                description: 'Reset inventory to starting elements only',
                warning: 'This will clear your current inventory',
                dangerous: false
            },
            {
                id: 'levels',
                name: 'Reset Levels',
                description: 'Reset levels, experience, and achievements only',
                warning: 'This will reset your progression but keep discoveries',
                dangerous: false
            }
        ];
    }

    // Execute reset based on type
    executeReset(resetType) {
        switch (resetType) {
            case 'full':
                return this.resetGame();
            case 'soft':
                return this.softReset();
            case 'inventory':
                return this.resetInventory();
            case 'levels':
                return this.resetLevels();
            default:
                return {
                    success: false,
                    message: 'Invalid reset type specified.'
                };
        }
    }
}

// Create global game engine instance
window.gameEngine = new GameEngine();
