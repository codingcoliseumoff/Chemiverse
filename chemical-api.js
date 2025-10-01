// Chemical API Integration for Real Data
class ChemicalAPI {
    constructor() {
        this.pubchemBaseURL = 'https://pubchem.ncbi.nlm.nih.gov/rest/pug';
        this.cache = new Map();
        this.requestQueue = [];
        this.isProcessing = false;
        
        // Rate limiting
        this.lastRequestTime = 0;
        this.minRequestInterval = 200; // 200ms between requests
    }

    // Get compound information from PubChem
    async getCompoundInfo(formula) {
        const cacheKey = `compound_${formula}`;
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }

        try {
            await this.rateLimitDelay();
            
            // First, try to get CID by molecular formula
            const cidResponse = await fetch(
                `${this.pubchemBaseURL}/compound/fastformula/${formula}/cids/JSON`
            );
            
            if (!cidResponse.ok) {
                throw new Error(`No compound found for formula: ${formula}`);
            }
            
            const cidData = await cidResponse.json();
            const cid = cidData.IdentifierList.CID[0];
            
            // Get detailed compound information
            const compoundResponse = await fetch(
                `${this.pubchemBaseURL}/compound/cid/${cid}/property/MolecularFormula,MolecularWeight,IUPACName,Title/JSON`
            );
            
            if (!compoundResponse.ok) {
                throw new Error(`Failed to get compound details for CID: ${cid}`);
            }
            
            const compoundData = await compoundResponse.json();
            const properties = compoundData.PropertyTable.Properties[0];
            
            const result = {
                cid: cid,
                formula: properties.MolecularFormula,
                name: properties.Title || properties.IUPACName,
                molecularWeight: properties.MolecularWeight,
                isValid: true,
                source: 'PubChem'
            };
            
            this.cache.set(cacheKey, result);
            return result;
            
        } catch (error) {
            console.warn(`PubChem lookup failed for ${formula}:`, error.message);
            
            // Return basic info if API fails
            const fallback = {
                formula: formula,
                name: this.generateCompoundName(formula),
                isValid: false,
                source: 'Generated',
                error: error.message
            };
            
            this.cache.set(cacheKey, fallback);
            return fallback;
        }
    }

    // Get element information
    async getElementInfo(symbol) {
        const cacheKey = `element_${symbol}`;
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }

        // Use local periodic table data for elements (more reliable than API)
        const elementData = this.getPeriodicTableData()[symbol];
        if (elementData) {
            this.cache.set(cacheKey, elementData);
            return elementData;
        }

        return null;
    }

    // Rate limiting helper
    async rateLimitDelay() {
        const now = Date.now();
        const timeSinceLastRequest = now - this.lastRequestTime;
        
        if (timeSinceLastRequest < this.minRequestInterval) {
            const delay = this.minRequestInterval - timeSinceLastRequest;
            await new Promise(resolve => setTimeout(resolve, delay));
        }
        
        this.lastRequestTime = Date.now();
    }

    // Generate compound name from formula (fallback)
    generateCompoundName(formula) {
        const elementCounts = this.parseFormula(formula);
        const elements = Object.keys(elementCounts);
        
        if (elements.length === 1) {
            const element = elements[0];
            const count = elementCounts[element];
            const elementName = this.getPeriodicTableData()[element]?.name || element;
            return count > 1 ? `${elementName} (${count} atoms)` : elementName;
        }
        
        // Simple compound naming
        const elementNames = elements.map(symbol => {
            const elementData = this.getPeriodicTableData()[symbol];
            return elementData ? elementData.name : symbol;
        });
        
        return `${elementNames.join('-')} Compound`;
    }

    // Parse chemical formula into element counts
    parseFormula(formula) {
        const elementCounts = {};
        const regex = /([A-Z][a-z]?)(\d*)/g;
        let match;
        
        while ((match = regex.exec(formula)) !== null) {
            const element = match[1];
            const count = parseInt(match[2]) || 1;
            elementCounts[element] = (elementCounts[element] || 0) + count;
        }
        
        return elementCounts;
    }

    // Get comprehensive periodic table data - All 118 elements
    getPeriodicTableData() {
        return {
            // Period 1
            'H': { name: 'Hydrogen', atomicNumber: 1, mass: 1.008, category: 'nonmetal', color: 'element-hydrogen' },
            'He': { name: 'Helium', atomicNumber: 2, mass: 4.003, category: 'noble-gas', color: 'element-helium' },
            
            // Period 2
            'Li': { name: 'Lithium', atomicNumber: 3, mass: 6.941, category: 'alkali-metal', color: 'element-lithium' },
            'Be': { name: 'Beryllium', atomicNumber: 4, mass: 9.012, category: 'alkaline-earth', color: 'element-beryllium' },
            'B': { name: 'Boron', atomicNumber: 5, mass: 10.81, category: 'metalloid', color: 'element-boron' },
            'C': { name: 'Carbon', atomicNumber: 6, mass: 12.01, category: 'nonmetal', color: 'element-carbon' },
            'N': { name: 'Nitrogen', atomicNumber: 7, mass: 14.01, category: 'nonmetal', color: 'element-nitrogen' },
            'O': { name: 'Oxygen', atomicNumber: 8, mass: 16.00, category: 'nonmetal', color: 'element-oxygen' },
            'F': { name: 'Fluorine', atomicNumber: 9, mass: 19.00, category: 'halogen', color: 'element-fluorine' },
            'Ne': { name: 'Neon', atomicNumber: 10, mass: 20.18, category: 'noble-gas', color: 'element-neon' },
            
            // Period 3
            'Na': { name: 'Sodium', atomicNumber: 11, mass: 22.99, category: 'alkali-metal', color: 'element-sodium' },
            'Mg': { name: 'Magnesium', atomicNumber: 12, mass: 24.31, category: 'alkaline-earth', color: 'element-magnesium' },
            'Al': { name: 'Aluminum', atomicNumber: 13, mass: 26.98, category: 'post-transition', color: 'element-aluminum' },
            'Si': { name: 'Silicon', atomicNumber: 14, mass: 28.09, category: 'metalloid', color: 'element-silicon' },
            'P': { name: 'Phosphorus', atomicNumber: 15, mass: 30.97, category: 'nonmetal', color: 'element-phosphorus' },
            'S': { name: 'Sulfur', atomicNumber: 16, mass: 32.07, category: 'nonmetal', color: 'element-sulfur' },
            'Cl': { name: 'Chlorine', atomicNumber: 17, mass: 35.45, category: 'halogen', color: 'element-chlorine' },
            'Ar': { name: 'Argon', atomicNumber: 18, mass: 39.95, category: 'noble-gas', color: 'element-argon' },
            
            // Period 4
            'K': { name: 'Potassium', atomicNumber: 19, mass: 39.10, category: 'alkali-metal', color: 'element-potassium' },
            'Ca': { name: 'Calcium', atomicNumber: 20, mass: 40.08, category: 'alkaline-earth', color: 'element-calcium' },
            'Sc': { name: 'Scandium', atomicNumber: 21, mass: 44.96, category: 'transition-metal', color: 'element-scandium' },
            'Ti': { name: 'Titanium', atomicNumber: 22, mass: 47.87, category: 'transition-metal', color: 'element-titanium' },
            'V': { name: 'Vanadium', atomicNumber: 23, mass: 50.94, category: 'transition-metal', color: 'element-vanadium' },
            'Cr': { name: 'Chromium', atomicNumber: 24, mass: 51.996, category: 'transition-metal', color: 'element-chromium' },
            'Mn': { name: 'Manganese', atomicNumber: 25, mass: 54.94, category: 'transition-metal', color: 'element-manganese' },
            'Fe': { name: 'Iron', atomicNumber: 26, mass: 55.85, category: 'transition-metal', color: 'element-iron' },
            'Co': { name: 'Cobalt', atomicNumber: 27, mass: 58.93, category: 'transition-metal', color: 'element-cobalt' },
            'Ni': { name: 'Nickel', atomicNumber: 28, mass: 58.69, category: 'transition-metal', color: 'element-nickel' },
            'Cu': { name: 'Copper', atomicNumber: 29, mass: 63.55, category: 'transition-metal', color: 'element-copper' },
            'Zn': { name: 'Zinc', atomicNumber: 30, mass: 65.38, category: 'transition-metal', color: 'element-zinc' },
            'Ga': { name: 'Gallium', atomicNumber: 31, mass: 69.72, category: 'post-transition', color: 'element-gallium' },
            'Ge': { name: 'Germanium', atomicNumber: 32, mass: 72.63, category: 'metalloid', color: 'element-germanium' },
            'As': { name: 'Arsenic', atomicNumber: 33, mass: 74.92, category: 'metalloid', color: 'element-arsenic' },
            'Se': { name: 'Selenium', atomicNumber: 34, mass: 78.97, category: 'nonmetal', color: 'element-selenium' },
            'Br': { name: 'Bromine', atomicNumber: 35, mass: 79.90, category: 'halogen', color: 'element-bromine' },
            'Kr': { name: 'Krypton', atomicNumber: 36, mass: 83.80, category: 'noble-gas', color: 'element-krypton' },
            
            // Period 5
            'Rb': { name: 'Rubidium', atomicNumber: 37, mass: 85.47, category: 'alkali-metal', color: 'element-rubidium' },
            'Sr': { name: 'Strontium', atomicNumber: 38, mass: 87.62, category: 'alkaline-earth', color: 'element-strontium' },
            'Y': { name: 'Yttrium', atomicNumber: 39, mass: 88.91, category: 'transition-metal', color: 'element-yttrium' },
            'Zr': { name: 'Zirconium', atomicNumber: 40, mass: 91.22, category: 'transition-metal', color: 'element-zirconium' },
            'Nb': { name: 'Niobium', atomicNumber: 41, mass: 92.91, category: 'transition-metal', color: 'element-niobium' },
            'Mo': { name: 'Molybdenum', atomicNumber: 42, mass: 95.95, category: 'transition-metal', color: 'element-molybdenum' },
            'Tc': { name: 'Technetium', atomicNumber: 43, mass: 98, category: 'transition-metal', color: 'element-technetium' },
            'Ru': { name: 'Ruthenium', atomicNumber: 44, mass: 101.07, category: 'transition-metal', color: 'element-ruthenium' },
            'Rh': { name: 'Rhodium', atomicNumber: 45, mass: 102.91, category: 'transition-metal', color: 'element-rhodium' },
            'Pd': { name: 'Palladium', atomicNumber: 46, mass: 106.42, category: 'transition-metal', color: 'element-palladium' },
            'Ag': { name: 'Silver', atomicNumber: 47, mass: 107.87, category: 'transition-metal', color: 'element-silver' },
            'Cd': { name: 'Cadmium', atomicNumber: 48, mass: 112.41, category: 'transition-metal', color: 'element-cadmium' },
            'In': { name: 'Indium', atomicNumber: 49, mass: 114.82, category: 'post-transition', color: 'element-indium' },
            'Sn': { name: 'Tin', atomicNumber: 50, mass: 118.71, category: 'post-transition', color: 'element-tin' },
            'Sb': { name: 'Antimony', atomicNumber: 51, mass: 121.76, category: 'metalloid', color: 'element-antimony' },
            'Te': { name: 'Tellurium', atomicNumber: 52, mass: 127.60, category: 'metalloid', color: 'element-tellurium' },
            'I': { name: 'Iodine', atomicNumber: 53, mass: 126.90, category: 'halogen', color: 'element-iodine' },
            'Xe': { name: 'Xenon', atomicNumber: 54, mass: 131.29, category: 'noble-gas', color: 'element-xenon' },
            
            // Period 6
            'Cs': { name: 'Cesium', atomicNumber: 55, mass: 132.91, category: 'alkali-metal', color: 'element-cesium' },
            'Ba': { name: 'Barium', atomicNumber: 56, mass: 137.33, category: 'alkaline-earth', color: 'element-barium' },
            'La': { name: 'Lanthanum', atomicNumber: 57, mass: 138.91, category: 'lanthanide', color: 'element-lanthanum' },
            'Ce': { name: 'Cerium', atomicNumber: 58, mass: 140.12, category: 'lanthanide', color: 'element-cerium' },
            'Pr': { name: 'Praseodymium', atomicNumber: 59, mass: 140.91, category: 'lanthanide', color: 'element-praseodymium' },
            'Nd': { name: 'Neodymium', atomicNumber: 60, mass: 144.24, category: 'lanthanide', color: 'element-neodymium' },
            'Pm': { name: 'Promethium', atomicNumber: 61, mass: 145, category: 'lanthanide', color: 'element-promethium' },
            'Sm': { name: 'Samarium', atomicNumber: 62, mass: 150.36, category: 'lanthanide', color: 'element-samarium' },
            'Eu': { name: 'Europium', atomicNumber: 63, mass: 151.96, category: 'lanthanide', color: 'element-europium' },
            'Gd': { name: 'Gadolinium', atomicNumber: 64, mass: 157.25, category: 'lanthanide', color: 'element-gadolinium' },
            'Tb': { name: 'Terbium', atomicNumber: 65, mass: 158.93, category: 'lanthanide', color: 'element-terbium' },
            'Dy': { name: 'Dysprosium', atomicNumber: 66, mass: 162.50, category: 'lanthanide', color: 'element-dysprosium' },
            'Ho': { name: 'Holmium', atomicNumber: 67, mass: 164.93, category: 'lanthanide', color: 'element-holmium' },
            'Er': { name: 'Erbium', atomicNumber: 68, mass: 167.26, category: 'lanthanide', color: 'element-erbium' },
            'Tm': { name: 'Thulium', atomicNumber: 69, mass: 168.93, category: 'lanthanide', color: 'element-thulium' },
            'Yb': { name: 'Ytterbium', atomicNumber: 70, mass: 173.05, category: 'lanthanide', color: 'element-ytterbium' },
            'Lu': { name: 'Lutetium', atomicNumber: 71, mass: 174.97, category: 'lanthanide', color: 'element-lutetium' },
            'Hf': { name: 'Hafnium', atomicNumber: 72, mass: 178.49, category: 'transition-metal', color: 'element-hafnium' },
            'Ta': { name: 'Tantalum', atomicNumber: 73, mass: 180.95, category: 'transition-metal', color: 'element-tantalum' },
            'W': { name: 'Tungsten', atomicNumber: 74, mass: 183.84, category: 'transition-metal', color: 'element-tungsten' },
            'Re': { name: 'Rhenium', atomicNumber: 75, mass: 186.21, category: 'transition-metal', color: 'element-rhenium' },
            'Os': { name: 'Osmium', atomicNumber: 76, mass: 190.23, category: 'transition-metal', color: 'element-osmium' },
            'Ir': { name: 'Iridium', atomicNumber: 77, mass: 192.22, category: 'transition-metal', color: 'element-iridium' },
            'Pt': { name: 'Platinum', atomicNumber: 78, mass: 195.08, category: 'transition-metal', color: 'element-platinum' },
            'Au': { name: 'Gold', atomicNumber: 79, mass: 196.97, category: 'transition-metal', color: 'element-gold' },
            'Hg': { name: 'Mercury', atomicNumber: 80, mass: 200.59, category: 'transition-metal', color: 'element-mercury' },
            'Tl': { name: 'Thallium', atomicNumber: 81, mass: 204.38, category: 'post-transition', color: 'element-thallium' },
            'Pb': { name: 'Lead', atomicNumber: 82, mass: 207.2, category: 'post-transition', color: 'element-lead' },
            'Bi': { name: 'Bismuth', atomicNumber: 83, mass: 208.98, category: 'post-transition', color: 'element-bismuth' },
            'Po': { name: 'Polonium', atomicNumber: 84, mass: 209, category: 'post-transition', color: 'element-polonium' },
            'At': { name: 'Astatine', atomicNumber: 85, mass: 210, category: 'halogen', color: 'element-astatine' },
            'Rn': { name: 'Radon', atomicNumber: 86, mass: 222, category: 'noble-gas', color: 'element-radon' },
            
            // Period 7
            'Fr': { name: 'Francium', atomicNumber: 87, mass: 223, category: 'alkali-metal', color: 'element-francium' },
            'Ra': { name: 'Radium', atomicNumber: 88, mass: 226, category: 'alkaline-earth', color: 'element-radium' },
            'Ac': { name: 'Actinium', atomicNumber: 89, mass: 227, category: 'actinide', color: 'element-actinium' },
            'Th': { name: 'Thorium', atomicNumber: 90, mass: 232.04, category: 'actinide', color: 'element-thorium' },
            'Pa': { name: 'Protactinium', atomicNumber: 91, mass: 231.04, category: 'actinide', color: 'element-protactinium' },
            'U': { name: 'Uranium', atomicNumber: 92, mass: 238.03, category: 'actinide', color: 'element-uranium' },
            'Np': { name: 'Neptunium', atomicNumber: 93, mass: 237, category: 'actinide', color: 'element-neptunium' },
            'Pu': { name: 'Plutonium', atomicNumber: 94, mass: 244, category: 'actinide', color: 'element-plutonium' },
            'Am': { name: 'Americium', atomicNumber: 95, mass: 243, category: 'actinide', color: 'element-americium' },
            'Cm': { name: 'Curium', atomicNumber: 96, mass: 247, category: 'actinide', color: 'element-curium' },
            'Bk': { name: 'Berkelium', atomicNumber: 97, mass: 247, category: 'actinide', color: 'element-berkelium' },
            'Cf': { name: 'Californium', atomicNumber: 98, mass: 251, category: 'actinide', color: 'element-californium' },
            'Es': { name: 'Einsteinium', atomicNumber: 99, mass: 252, category: 'actinide', color: 'element-einsteinium' },
            'Fm': { name: 'Fermium', atomicNumber: 100, mass: 257, category: 'actinide', color: 'element-fermium' },
            'Md': { name: 'Mendelevium', atomicNumber: 101, mass: 258, category: 'actinide', color: 'element-mendelevium' },
            'No': { name: 'Nobelium', atomicNumber: 102, mass: 259, category: 'actinide', color: 'element-nobelium' },
            'Lr': { name: 'Lawrencium', atomicNumber: 103, mass: 262, category: 'actinide', color: 'element-lawrencium' },
            'Rf': { name: 'Rutherfordium', atomicNumber: 104, mass: 267, category: 'transition-metal', color: 'element-rutherfordium' },
            'Db': { name: 'Dubnium', atomicNumber: 105, mass: 270, category: 'transition-metal', color: 'element-dubnium' },
            'Sg': { name: 'Seaborgium', atomicNumber: 106, mass: 271, category: 'transition-metal', color: 'element-seaborgium' },
            'Bh': { name: 'Bohrium', atomicNumber: 107, mass: 270, category: 'transition-metal', color: 'element-bohrium' },
            'Hs': { name: 'Hassium', atomicNumber: 108, mass: 277, category: 'transition-metal', color: 'element-hassium' },
            'Mt': { name: 'Meitnerium', atomicNumber: 109, mass: 276, category: 'transition-metal', color: 'element-meitnerium' },
            'Ds': { name: 'Darmstadtium', atomicNumber: 110, mass: 281, category: 'transition-metal', color: 'element-darmstadtium' },
            'Rg': { name: 'Roentgenium', atomicNumber: 111, mass: 280, category: 'transition-metal', color: 'element-roentgenium' },
            'Cn': { name: 'Copernicium', atomicNumber: 112, mass: 285, category: 'transition-metal', color: 'element-copernicium' },
            'Nh': { name: 'Nihonium', atomicNumber: 113, mass: 284, category: 'post-transition', color: 'element-nihonium' },
            'Fl': { name: 'Flerovium', atomicNumber: 114, mass: 289, category: 'post-transition', color: 'element-flerovium' },
            'Mc': { name: 'Moscovium', atomicNumber: 115, mass: 288, category: 'post-transition', color: 'element-moscovium' },
            'Lv': { name: 'Livermorium', atomicNumber: 116, mass: 293, category: 'post-transition', color: 'element-livermorium' },
            'Ts': { name: 'Tennessine', atomicNumber: 117, mass: 294, category: 'halogen', color: 'element-tennessine' },
            'Og': { name: 'Oganesson', atomicNumber: 118, mass: 294, category: 'noble-gas', color: 'element-oganesson' }
        };
    }

    // Get all available elements
    getAllElements() {
        const periodicData = this.getPeriodicTableData();
        return Object.entries(periodicData).map(([symbol, data]) => ({
            id: symbol,
            symbol: symbol,
            type: 'element',
            unlocked: true, // All elements available
            ...data
        }));
    }

    // Check if a combination could theoretically form a compound
    async validateCombination(elementCounts, conditions = []) {
        const elements = Object.keys(elementCounts);
        
        // Basic validation rules
        if (elements.length < 2) {
            return { valid: false, reason: 'Need at least 2 different elements' };
        }

        // Generate possible molecular formula
        const formula = this.generateMolecularFormula(elementCounts);
        
        // Try to find this compound in PubChem
        const compoundInfo = await this.getCompoundInfo(formula);
        
        if (compoundInfo.isValid) {
            return {
                valid: true,
                compound: compoundInfo,
                formula: formula
            };
        }

        // If not found in PubChem, use chemical rules
        return this.validateByChemicalRules(elementCounts, conditions);
    }

    // Generate molecular formula from element counts
    generateMolecularFormula(elementCounts) {
        const elements = Object.keys(elementCounts).sort();
        let formula = '';
        
        for (const element of elements) {
            const count = elementCounts[element];
            formula += element + (count > 1 ? count : '');
        }
        
        return formula;
    }

    // Validate using basic chemical rules (fallback)
    validateByChemicalRules(elementCounts, conditions) {
        const elements = Object.keys(elementCounts);
        const periodicData = this.getPeriodicTableData();
        
        // Check for noble gas combinations (usually don't react)
        const nobleGases = ['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn'];
        const hasNobleGas = elements.some(el => nobleGases.includes(el));
        
        if (hasNobleGas && !conditions.includes('pressure')) {
            return { valid: false, reason: 'Noble gases rarely form compounds without extreme conditions' };
        }

        // Basic electronegativity rules
        const metals = elements.filter(el => {
            const category = periodicData[el]?.category;
            return category && (category.includes('metal') || category === 'transition-metal');
        });
        
        const nonmetals = elements.filter(el => {
            const category = periodicData[el]?.category;
            return category === 'nonmetal' || category === 'halogen';
        });

        // Metal + nonmetal usually forms ionic compounds
        if (metals.length > 0 && nonmetals.length > 0) {
            const formula = this.generateMolecularFormula(elementCounts);
            return {
                valid: true,
                compound: {
                    formula: formula,
                    name: this.generateCompoundName(formula),
                    type: 'ionic',
                    source: 'Chemical Rules'
                },
                formula: formula
            };
        }

        // Nonmetal + nonmetal can form covalent compounds
        if (nonmetals.length === elements.length) {
            const formula = this.generateMolecularFormula(elementCounts);
            return {
                valid: true,
                compound: {
                    formula: formula,
                    name: this.generateCompoundName(formula),
                    type: 'covalent',
                    source: 'Chemical Rules'
                },
                formula: formula
            };
        }

        return { valid: false, reason: 'This combination is unlikely to form a stable compound' };
    }

    // Get random element suggestions
    getRandomElements(count = 5) {
        const allElements = this.getAllElements();
        const shuffled = allElements.sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    }

    // Search for compounds by name or formula
    async searchCompounds(query) {
        try {
            await this.rateLimitDelay();
            
            const response = await fetch(
                `${this.pubchemBaseURL}/compound/name/${encodeURIComponent(query)}/cids/JSON?name_type=word`
            );
            
            if (!response.ok) {
                return [];
            }
            
            const data = await response.json();
            const cids = data.IdentifierList.CID.slice(0, 10); // Limit to 10 results
            
            const compounds = [];
            for (const cid of cids) {
                try {
                    const compoundResponse = await fetch(
                        `${this.pubchemBaseURL}/compound/cid/${cid}/property/MolecularFormula,Title/JSON`
                    );
                    
                    if (compoundResponse.ok) {
                        const compoundData = await compoundResponse.json();
                        const properties = compoundData.PropertyTable.Properties[0];
                        
                        compounds.push({
                            cid: cid,
                            formula: properties.MolecularFormula,
                            name: properties.Title,
                            source: 'PubChem'
                        });
                    }
                } catch (error) {
                    console.warn(`Failed to get details for CID ${cid}:`, error);
                }
            }
            
            return compounds;
            
        } catch (error) {
            console.warn(`Search failed for query "${query}":`, error);
            return [];
        }
    }
}

// Create global instance
window.chemicalAPI = new ChemicalAPI();
