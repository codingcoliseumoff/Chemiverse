// Enhanced Chemical Database for Chemiverse with API Integration
class ChemicalDatabase {
    constructor() {
        this.discoveredCompounds = new Map();
        this.unlockedElements = new Set(['H', 'He', 'C', 'O']); // Starting elements
        this.reactionHistory = [];
        this.maxReactionSlots = 10; // Maximum number of reaction slots
        
        // Discovered compounds will be stored here dynamically
        this.compounds = new Map();
        
        // Predefined fun facts for elements
        this.elementFunFacts = {
            'H': 'The most abundant element in the universe. Powers the stars!',
            'He': 'Makes your voice squeaky and balloons float!',
            'Li': 'Powers your phone battery and treats mood disorders.',
            'Be': 'Lighter than aluminum but stronger than steel!',
            'B': 'Essential for plant growth and makes really hard ceramics.',
            'C': 'The backbone of all life on Earth. Forms diamonds and graphite!',
            'N': 'Makes up 78% of Earth\'s atmosphere. Essential for proteins!',
            'O': 'Essential for breathing and combustion. Makes up 21% of air!',
            'F': 'The most reactive element. Found in toothpaste!',
            'Ne': 'Glows bright orange-red in neon signs!',
            'Na': 'Explodes in water! Essential for nerve function.',
            'Mg': 'Burns with a brilliant white light. Found in chlorophyll!',
            'Al': 'Most abundant metal in Earth\'s crust. Never rusts!',
            'Si': 'Makes computer chips possible. Second most abundant element in crust.',
            'P': 'Glows in the dark! Essential for DNA and bones.',
            'S': 'Smells like rotten eggs. Essential for proteins.',
            'Cl': 'Keeps swimming pools clean. Essential for digestion.',
            'Ar': 'Protects welding from oxygen. Makes up 1% of air.',
            'K': 'Makes bananas radioactive! Essential for muscle function.',
            'Ca': 'Builds strong bones and teeth. Makes limestone.',
            'Fe': 'Makes blood red and steel strong. Most common element on Earth.',
            'Cu': 'Conducts electricity perfectly. Turns green when oxidized.',
            'Zn': 'Protects steel from rust. Essential for immune system.',
            'Ag': 'Best electrical conductor. Has antibacterial properties.',
            'Au': 'Never tarnishes or corrodes. Conducts electricity perfectly.',
            'Pb': 'Dense and toxic. Used in ancient Rome for pipes.',
            'U': 'Powers nuclear reactors. Naturally radioactive.'
        };

        // Special achievements and easter eggs
        this.achievements = new Map();
        this.easterEggs = {
            'fusion': {
                condition: (elements) => elements.includes('H') && elements.includes('He'),
                result: { name: 'Stellar Fusion', formula: '⭐', funFact: 'You\'ve created a star! Nuclear fusion at work.' }
            },
            'life': {
                condition: (elements) => elements.includes('C') && elements.includes('H') && elements.includes('O') && elements.includes('N'),
                result: { name: 'Organic Molecule', formula: '🧬', funFact: 'The building blocks of life!' }
            }
        };

        // Lab unlock conditions
        this.labUnlocks = {
            'earth-lab': ['C6H12O6'], // Unlock Earth Lab when glucose is discovered
            'industrial-lab': ['C2H6O', 'NH3'], // Unlock Industrial Lab with ethanol and ammonia
            'cosmic-lab': ['Star'] // Unlock Cosmic Lab with star
        };
        
        // Initialize with API data
        this.initializeElements();
    }

    async initializeElements() {
        try {
            this.elements = await this.loadElementsFromAPI();
        } catch (error) {
            console.warn('Failed to load elements from API, using fallback data');
            this.elements = this.getFallbackElements();
        }
    }

    async loadElementsFromAPI() {
        if (!window.chemicalAPI) {
            throw new Error('Chemical API not available');
        }
        
        const elements = window.chemicalAPI.getAllElements();
        const elementMap = {};
        
        elements.forEach(element => {
            elementMap[element.symbol] = {
                ...element,
                unlocked: this.unlockedElements.has(element.symbol),
                funFact: this.getElementFunFact(element.symbol)
            };
        });
        
        return elementMap;
    }

    getFallbackElements() {
        return {
            'H': {
                name: 'Hydrogen',
                symbol: 'H',
                type: 'element',
                category: 'nonmetal',
                color: 'element-hydrogen',
                unlocked: true,
                funFact: 'The most abundant element in the universe. Powers the stars!'
            },
            'He': {
                name: 'Helium',
                symbol: 'He',
                type: 'element',
                category: 'noble-gas',
                color: 'element-helium',
                unlocked: true,
                funFact: 'Makes your voice squeaky and balloons float!'
            },
            'C': {
                name: 'Carbon',
                symbol: 'C',
                type: 'element',
                category: 'nonmetal',
                color: 'element-carbon',
                unlocked: true,
                funFact: 'The backbone of all life on Earth. Forms diamonds and graphite!'
            },
            'O': {
                name: 'Oxygen',
                symbol: 'O',
                type: 'element',
                category: 'nonmetal',
                color: 'element-oxygen',
                unlocked: true,
                funFact: 'Essential for breathing and combustion. Makes up 21% of air!'
            }
        };
    }

    // Get fun fact for an element
    getElementFunFact(symbol) {
        return this.elementFunFacts[symbol] || 'A fascinating element with unique properties!';
    }

    // Get all available items (elements + discovered compounds)
    getAllItems() {
        const items = { ...this.elements };
        
        // Add discovered compounds
        for (const [formula, compound] of this.compounds) {
            items[formula] = compound;
        }
        
        return items;
    }

    // Get unlocked items only
    getUnlockedItems() {
        const allItems = this.getAllItems();
        return Object.fromEntries(
            Object.entries(allItems).filter(([key, item]) => item.unlocked)
        );
    }

    // Check if a reaction is possible using API
    async canReact(elementCounts, conditions = []) {
        if (!window.chemicalAPI) {
            return null;
        }
        
        try {
            const validation = await window.chemicalAPI.validateCombination(elementCounts, conditions);
            return validation.valid ? validation : null;
        } catch (error) {
            console.warn('Reaction validation failed:', error);
            return null;
        }
    }

    // Perform a reaction using API
    async react(elementCounts, conditions = []) {
        const validation = await this.canReact(elementCounts, conditions);
        if (!validation) return null;

        const compound = validation.compound;
        const formula = validation.formula;
        
        // Check for easter eggs
        const elements = Object.keys(elementCounts);
        let easterEgg = null;
        
        for (const [name, egg] of Object.entries(this.easterEggs)) {
            if (egg.condition(elements)) {
                easterEgg = egg.result;
                break;
            }
        }
        
        if (easterEgg) {
            // Add easter egg to compounds
            this.compounds.set(easterEgg.name, {
                id: easterEgg.name,
                name: easterEgg.name,
                formula: easterEgg.formula,
                type: 'special',
                category: 'easter-egg',
                color: 'molecule',
                unlocked: true,
                funFact: easterEgg.funFact
            });
            
            return {
                products: [{
                    id: easterEgg.name,
                    ...this.compounds.get(easterEgg.name)
                }],
                isEasterEgg: true
            };
        }
        
        // Add compound to discovered compounds
        if (!this.compounds.has(formula)) {
            this.compounds.set(formula, {
                id: formula,
                name: compound.name || compound.formula,
                formula: compound.formula,
                type: 'molecule',
                category: compound.type || 'compound',
                color: 'molecule',
                unlocked: true,
                funFact: this.generateCompoundFunFact(compound),
                source: compound.source
            });
        }
        
        // Record reaction in history
        this.reactionHistory.push({
            reactants: elementCounts,
            product: formula,
            conditions: conditions,
            timestamp: new Date().toISOString()
        });
        
        return {
            products: [{
                id: formula,
                ...this.compounds.get(formula)
            }],
            isEasterEgg: false
        };
    }
    
    // Generate fun fact for a compound
    generateCompoundFunFact(compound) {
        if (compound.source === 'PubChem') {
            return `Real compound found in PubChem database! Molecular weight: ${compound.molecularWeight || 'Unknown'}`;
        } else {
            return `Theoretical compound based on chemical rules. ${compound.type === 'ionic' ? 'Forms ionic bonds.' : 'Forms covalent bonds.'}`;
        }
    }

    // Unlock an element
    unlockElement(elementSymbol) {
        this.unlockedElements.add(elementSymbol);
        if (this.elements && this.elements[elementSymbol]) {
            this.elements[elementSymbol].unlocked = true;
        }
    }
    
    // Check if element is unlocked
    isElementUnlocked(elementSymbol) {
        return this.unlockedElements.has(elementSymbol);
    }

    // Check which labs should be unlocked
    getUnlockedLabs() {
        const unlockedLabs = ['basic']; // Basic lab is always unlocked
        const discoveredFormulas = Array.from(this.compounds.keys());
        
        for (const [labId, requirements] of Object.entries(this.labUnlocks)) {
            const hasAllRequirements = requirements.every(req => 
                discoveredFormulas.includes(req)
            );
            if (hasAllRequirements) {
                unlockedLabs.push(labId);
            }
        }
        
        return unlockedLabs;
    }

    // Get starting elements (unlocked by default)
    getStartingElements() {
        if (!this.elements) {
            return this.getFallbackStartingElements();
        }
        
        return Object.entries(this.elements)
            .filter(([key, element]) => this.unlockedElements.has(key))
            .map(([key, element]) => ({ id: key, ...element }));
    }
    
    // Fallback starting elements
    getFallbackStartingElements() {
        const fallback = this.getFallbackElements();
        return Object.entries(fallback)
            .map(([key, element]) => ({ id: key, ...element }));
    }
    
    // Get all unlocked elements
    getUnlockedElements() {
        if (!this.elements) {
            return this.getFallbackStartingElements();
        }
        
        return Object.entries(this.elements)
            .filter(([key, element]) => this.unlockedElements.has(key))
            .map(([key, element]) => ({ id: key, ...element }));
    }
    
    // Get discovered compounds
    getDiscoveredCompounds() {
        return Array.from(this.compounds.values());
    }
    
    // Get reaction history
    getReactionHistory() {
        return this.reactionHistory;
    }
    
    // Clear all data (for reset)
    reset() {
        this.discoveredCompounds.clear();
        this.compounds.clear();
        this.reactionHistory = [];
        this.achievements.clear();
        this.unlockedElements = new Set(['H', 'He', 'C', 'O']);
        
        // Re-initialize elements
        this.initializeElements();
    }
}

// Create global instance
window.chemicalDB = new ChemicalDatabase();
