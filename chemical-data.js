// Enhanced Chemical Database for Chemiverse with API Integration
class ChemicalDatabase {
    constructor() {
        this.discoveredCompounds = new Map();
        this.unlockedElements = new Set(['H', 'He', 'C', 'O']); // Starting elements
        this.reactionHistory = [];
        this.maxReactionSlots = 10; // Maximum number of reaction slots
        this.isInitialized = false;
        
        // Discovered compounds will be stored here dynamically
        this.compounds = new Map();
        
        // Predefined fun facts for elements - All 118 elements
        this.elementFunFacts = {
            // Period 1
            'H': 'The most abundant element in the universe. Powers the stars!',
            'He': 'Makes your voice squeaky and balloons float!',
            
            // Period 2
            'Li': 'Powers your phone battery and treats mood disorders.',
            'Be': 'Lighter than aluminum but stronger than steel!',
            'B': 'Essential for plant growth and makes really hard ceramics.',
            'C': 'The backbone of all life on Earth. Forms diamonds and graphite!',
            'N': 'Makes up 78% of Earth\'s atmosphere. Essential for proteins!',
            'O': 'Essential for breathing and combustion. Makes up 21% of air!',
            'F': 'The most reactive element. Found in toothpaste!',
            'Ne': 'Glows bright orange-red in neon signs!',
            
            // Period 3
            'Na': 'Explodes in water! Essential for nerve function.',
            'Mg': 'Burns with a brilliant white light. Found in chlorophyll!',
            'Al': 'Most abundant metal in Earth\'s crust. Never rusts!',
            'Si': 'Makes computer chips possible. Second most abundant element in crust.',
            'P': 'Glows in the dark! Essential for DNA and bones.',
            'S': 'Smells like rotten eggs. Essential for proteins.',
            'Cl': 'Keeps swimming pools clean. Essential for digestion.',
            'Ar': 'Protects welding from oxygen. Makes up 1% of air.',
            
            // Period 4
            'K': 'Makes bananas radioactive! Essential for muscle function.',
            'Ca': 'Builds strong bones and teeth. Makes limestone.',
            'Sc': 'Named after Scandinavia. Used in aerospace alloys.',
            'Ti': 'Stronger than steel but half the weight. Used in spacecraft!',
            'V': 'Named after Vanadis, Norse goddess of beauty. Makes super-strong steel.',
            'Cr': 'Makes stainless steel stainless. Gives rubies their red color!',
            'Mn': 'Essential for steel production. Makes purple glass!',
            'Fe': 'Makes blood red and steel strong. Most common element on Earth.',
            'Co': 'Makes beautiful blue glass. Essential for vitamin B12!',
            'Ni': 'Magnetic and corrosion-resistant. Found in meteorites!',
            'Cu': 'Conducts electricity perfectly. Turns green when oxidized.',
            'Zn': 'Protects steel from rust. Essential for immune system.',
            'Ga': 'Melts in your hand! Used in computer chips.',
            'Ge': 'Predicted by Mendeleev before discovery. Semiconductor pioneer!',
            'As': 'Poisonous but essential in tiny amounts. Used in electronics.',
            'Se': 'Protects against radiation damage. Essential antioxidant!',
            'Br': 'Only liquid nonmetal at room temperature. Smells terrible!',
            'Kr': 'Superman\'s weakness! Actually just a noble gas.',
            
            // Period 5
            'Rb': 'Most reactive alkali metal. Explodes violently in water!',
            'Sr': 'Makes fireworks red. Found in your bones!',
            'Y': 'Named after Ytterby, Sweden. Makes TV screens glow red!',
            'Zr': 'Nuclear reactor fuel cladding. Extremely corrosion resistant.',
            'Nb': 'Superconductor at low temperatures. Used in MRI machines!',
            'Mo': 'Essential for life. Helps plants use nitrogen!',
            'Tc': 'First artificially made element. All isotopes radioactive!',
            'Ru': 'Hardens platinum. Used in fountain pen tips!',
            'Rh': 'Most expensive precious metal. Catalyzes car exhausts!',
            'Pd': 'Absorbs 900 times its volume in hydrogen! Purifies hydrogen.',
            'Ag': 'Best electrical conductor. Has antibacterial properties.',
            'Cd': 'Toxic heavy metal. Used in rechargeable batteries.',
            'In': 'Softer than lead. Makes touchscreens work!',
            'Sn': 'Makes bronze when mixed with copper. Prevents "tin pest"!',
            'Sb': 'Ancient eye makeup ingredient. Makes flame-retardant materials.',
            'Te': 'Gives garlic breath when handled! Used in solar cells.',
            'I': 'Essential for thyroid function. Turns purple when heated!',
            'Xe': 'Ion drives for spacecraft. Makes the brightest headlights!',
            
            // Period 6
            'Cs': 'Most reactive metal. Used in atomic clocks!',
            'Ba': 'Makes fireworks green. Used in medical X-rays!',
            'La': 'First rare earth element. Makes camera lenses!',
            'Ce': 'Most abundant rare earth. Polishes glass to perfection!',
            'Pr': 'Makes yellow-green glass. Used in aircraft engines!',
            'Nd': 'Makes the strongest permanent magnets. Powers wind turbines!',
            'Pm': 'Glows in the dark! All isotopes are radioactive.',
            'Sm': 'Makes incredibly strong magnets. Used in headphones!',
            'Eu': 'Makes red phosphors in TV screens. Most reactive rare earth!',
            'Gd': 'Best neutron absorber. Used in MRI contrast agents!',
            'Tb': 'Makes green phosphors. Used in energy-efficient bulbs!',
            'Dy': 'Most magnetic element at low temperatures. Rare earth magnet booster!',
            'Ho': 'Strongest magnetic field of any element. Yellow-colored salts!',
            'Er': 'Pink-colored salts. Amplifies light in fiber optics!',
            'Tm': 'Rarest stable rare earth. Makes portable X-ray machines!',
            'Yb': 'Soft and malleable. Used in stress gauges!',
            'Lu': 'Hardest and densest rare earth. Most expensive rare earth!',
            'Hf': 'Twin of zirconium. Used in nuclear reactor control rods!',
            'Ta': 'More corrosion-resistant than glass! Used in surgery implants.',
            'W': 'Highest melting point of any metal. Makes light bulb filaments!',
            'Re': 'Last stable element discovered. Densest liquid metal!',
            'Os': 'Densest naturally occurring element. Smells terrible!',
            'Ir': 'Most corrosion-resistant metal. Defines the kilogram standard!',
            'Pt': 'Never tarnishes. Catalyzes car exhausts and makes jewelry!',
            'Au': 'Never tarnishes or corrodes. Conducts electricity perfectly.',
            'Hg': 'Only liquid metal at room temperature. Toxic but fascinating!',
            'Tl': 'Poisonous "inheritance powder." Makes rat poison!',
            'Pb': 'Dense and toxic. Used in ancient Rome for pipes.',
            'Bi': 'Most diamagnetic element. Grows beautiful crystals!',
            'Po': 'Discovered by Marie Curie. Extremely radioactive and toxic!',
            'At': 'Rarest naturally occurring element. Halogen that doesn\'t exist long!',
            'Rn': 'Radioactive noble gas. Seeps from granite and causes cancer.',
            
            // Period 7
            'Fr': 'Most unstable alkali metal. Only 20 atoms exist at any time!',
            'Ra': 'Glows in the dark! Discovered by Marie Curie.',
            'Ac': 'Glows blue in the dark. Extremely radioactive!',
            'Th': 'More abundant than silver. Powers some nuclear reactors!',
            'Pa': 'Extremely rare and radioactive. Glows bright blue!',
            'U': 'Powers nuclear reactors. Naturally radioactive.',
            'Np': 'First transuranium element. Named after planet Neptune!',
            'Pu': 'Most dangerous element. Powers nuclear weapons!',
            'Am': 'Found in smoke detectors. Glows in the dark!',
            'Cm': 'Glows red in the dark. Named after Marie Curie!',
            'Bk': 'Named after Berkeley, California. Extremely radioactive!',
            'Cf': 'Most expensive element. Costs $27 million per gram!',
            'Es': 'Named after Einstein. Created in hydrogen bomb tests!',
            'Fm': 'Named after Enrico Fermi. Extremely short-lived!',
            'Md': 'Named after Mendeleev. Made one atom at a time!',
            'No': 'Named after Alfred Nobel. Extremely unstable!',
            'Lr': 'Named after Ernest Lawrence. Completes the actinides!',
            'Rf': 'Named after Ernest Rutherford. Extremely short-lived!',
            'Db': 'Named after Dubnium, Russia. Lasts milliseconds!',
            'Sg': 'Named after Glenn Seaborg. Synthetic superheavy element!',
            'Bh': 'Named after Niels Bohr. Exists for microseconds!',
            'Hs': 'Named after Hesse, Germany. Extremely unstable!',
            'Mt': 'Named after Lise Meitner. Radioactive and synthetic!',
            'Ds': 'Named after Darmstadt, Germany. Superheavy and unstable!',
            'Rg': 'Named after Wilhelm Röntgen. X-ray discoverer honored!',
            'Cn': 'Named after Nicolaus Copernicus. Superheavy element!',
            'Nh': 'Named after Nihon (Japan). First element named after Asian country!',
            'Fl': 'Named after Flerov Lab. Superheavy and synthetic!',
            'Mc': 'Named after Moscow. Russian contribution to periodic table!',
            'Lv': 'Named after Livermore Lab. American superheavy element!',
            'Ts': 'Named after Tennessee. Halogen that barely exists!',
            'Og': 'Named after Yuri Oganessian. Heaviest known element!'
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
        
        // Initialize with API data (async)
        this.initializeElements().then(() => {
            this.isInitialized = true;
            console.log('🧪 Chemical Database initialized successfully');
        }).catch(error => {
            console.warn('Failed to initialize chemical database with API, using fallback:', error);
            this.elements = this.getFallbackElements();
            this.isInitialized = true;
        });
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
        // If API fails, use the complete periodic table data from the API class
        if (window.chemicalAPI) {
            const periodicData = window.chemicalAPI.getPeriodicTableData();
            const fallbackElements = {};
            
            // Convert API format to database format
            for (const [symbol, data] of Object.entries(periodicData)) {
                fallbackElements[symbol] = {
                    name: data.name,
                    symbol: symbol,
                    type: 'element',
                    category: data.category,
                    color: data.color,
                    unlocked: this.unlockedElements.has(symbol),
                    funFact: this.getElementFunFact(symbol),
                    atomicNumber: data.atomicNumber,
                    mass: data.mass
                };
            }
            
            return fallbackElements;
        }
        
        // Ultimate fallback if even the API class fails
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

    // Unlock an element (for backward compatibility)
    unlockItem(elementSymbol) {
        this.unlockElement(elementSymbol);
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
