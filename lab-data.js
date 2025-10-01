// Specialized Lab Data - Themed Labs with Unique Elements and UI
class LabManager {
    constructor() {
        this.labs = new Map();
        this.initializeLabs();
    }

    initializeLabs() {
        // Basic Chemistry Lab
        this.labs.set('basic', {
            id: 'basic',
            name: '🧪 Basic Chemistry Lab',
            description: 'Your starting laboratory for fundamental chemistry experiments',
            unlockLevel: 1,
            theme: {
                primaryColor: '#4ecdc4',
                secondaryColor: '#45b7d1',
                backgroundColor: 'linear-gradient(135deg, #0f0f0f 0%, #1a1a1a 50%, #0f0f0f 100%)',
                accentColor: '#ff6b6b'
            },
            elements: ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar'],
            specialItems: [
                { id: 'H2O', name: 'Water', symbol: 'H2O', category: 'compound' },
                { id: 'NaCl', name: 'Salt', symbol: 'NACL', category: 'compound' },
                { id: 'CO2', name: 'Carbon Dioxide', symbol: 'CO2', category: 'compound' }
            ],
            reactions: {
                'H+O': ['H2O'],
                'Na+Cl': ['NaCl'],
                'C+O': ['CO2']
            }
        });

        // Earth/Nature Lab
        this.labs.set('earth', {
            id: 'earth',
            name: '🌍 Earth Sciences Lab',
            description: 'Explore the natural world with geology, botany, and environmental science',
            unlockLevel: 7,
            theme: {
                primaryColor: '#27ae60',
                secondaryColor: '#2ecc71',
                backgroundColor: 'linear-gradient(135deg, #0d4f1c 0%, #1e5f2e 50%, #0d4f1c 100%)',
                accentColor: '#f39c12'
            },
            elements: [
                // Natural elements
                'Ca', 'K', 'Fe', 'Mg', 'Si', 'Al', 'O', 'C', 'N', 'P', 'S'
            ],
            specialItems: [
                { id: 'SEED', name: 'Seed', symbol: '🌱', category: 'biological', description: 'The beginning of life' },
                { id: 'SOIL', name: 'Fertile Soil', symbol: '🌱', category: 'geological', description: 'Rich earth for growing' },
                { id: 'H2O', name: 'Pure Water', symbol: 'H2O', category: 'natural', description: 'Life-giving water' },
                { id: 'SUNLIGHT', name: 'Sunlight', symbol: '☀️', category: 'energy', description: 'Solar energy for photosynthesis' },
                { id: 'TREE', name: 'Tree', symbol: '🌳', category: 'biological', description: 'Mighty oak tree' },
                { id: 'FLOWER', name: 'Flower', symbol: '🌸', category: 'biological', description: 'Beautiful blossom' },
                { id: 'FRUIT', name: 'Fruit', symbol: '🍎', category: 'biological', description: 'Nutritious apple' },
                { id: 'ROCK', name: 'Rock', symbol: '🪨', category: 'geological', description: 'Solid mineral formation' },
                { id: 'CRYSTAL', name: 'Crystal', symbol: '💎', category: 'geological', description: 'Crystalline structure' },
                { id: 'WIND', name: 'Wind', symbol: '💨', category: 'natural', description: 'Moving air currents' },
                { id: 'RAIN', name: 'Rain', symbol: '🌧️', category: 'natural', description: 'Precipitation from clouds' },
                { id: 'LIGHTNING', name: 'Lightning', symbol: '⚡', category: 'energy', description: 'Electrical discharge' }
            ],
            reactions: {
                'SEED+SOIL+WATER+SUNLIGHT': ['TREE'],
                'TREE+SUNLIGHT': ['FLOWER', 'FRUIT'],
                'ROCK+WATER': ['CRYSTAL'],
                'WATER+SUNLIGHT': ['RAIN'],
                'WIND+WATER': ['RAIN'],
                'LIGHTNING+TREE': ['FIRE'],
                'SOIL+WATER': ['MUD']
            },
            funFacts: {
                'TREE': 'A single tree can produce enough oxygen for two people for a whole year! 🌳',
                'LIGHTNING': 'Lightning is 5 times hotter than the surface of the sun! ⚡',
                'CRYSTAL': 'Some crystals can grow for millions of years underground! 💎'
            }
        });

        // Industrial Lab
        this.labs.set('industrial', {
            id: 'industrial',
            name: '🏭 Industrial Engineering Lab',
            description: 'Manufacturing, materials science, and industrial processes',
            unlockLevel: 18,
            theme: {
                primaryColor: '#e67e22',
                secondaryColor: '#d35400',
                backgroundColor: 'linear-gradient(135deg, #2c1810 0%, #3d2317 50%, #2c1810 100%)',
                accentColor: '#f1c40f'
            },
            elements: [
                'Fe', 'Cu', 'Al', 'Zn', 'Sn', 'Pb', 'Ni', 'Cr', 'Ti', 'C', 'Si'
            ],
            specialItems: [
                { id: 'STEEL', name: 'Steel', symbol: '🔩', category: 'alloy', description: 'Strong iron-carbon alloy' },
                { id: 'BRONZE', name: 'Bronze', symbol: '🥉', category: 'alloy', description: 'Copper-tin alloy' },
                { id: 'BRASS', name: 'Brass', symbol: '🎺', category: 'alloy', description: 'Copper-zinc alloy' },
                { id: 'WIRE', name: 'Copper Wire', symbol: '🔌', category: 'component', description: 'Electrical conductor' },
                { id: 'GEAR', name: 'Gear', symbol: '⚙️', category: 'mechanical', description: 'Rotating machine part' },
                { id: 'SPRING', name: 'Spring', symbol: '🌀', category: 'mechanical', description: 'Elastic component' },
                { id: 'MAGNET', name: 'Magnet', symbol: '🧲', category: 'component', description: 'Magnetic field generator' },
                { id: 'BATTERY', name: 'Battery', symbol: '🔋', category: 'energy', description: 'Electrical energy storage' },
                { id: 'MOTOR', name: 'Electric Motor', symbol: '⚡', category: 'machine', description: 'Converts electricity to motion' },
                { id: 'TURBINE', name: 'Turbine', symbol: '🌪️', category: 'machine', description: 'Rotary engine' },
                { id: 'FURNACE', name: 'Furnace', symbol: '🔥', category: 'equipment', description: 'High-temperature heating' },
                { id: 'CONVEYOR', name: 'Conveyor Belt', symbol: '📦', category: 'transport', description: 'Material transport system' }
            ],
            reactions: {
                'Fe+C': ['STEEL'],
                'Cu+Sn': ['BRONZE'],
                'Cu+Zn': ['BRASS'],
                'Cu': ['WIRE'],
                'STEEL': ['GEAR', 'SPRING'],
                'Fe+MAGNET': ['MOTOR'],
                'MOTOR+STEEL': ['TURBINE'],
                'Fe+FURNACE': ['STEEL'],
                'GEAR+MOTOR': ['CONVEYOR']
            },
            funFacts: {
                'STEEL': 'Steel is recycled more than any other material on Earth! ♻️',
                'BRONZE': 'The Bronze Age lasted over 2000 years and changed civilization! 🏛️',
                'TURBINE': 'Wind turbines can generate enough power for 1,400 homes! 🌬️'
            }
        });

        // Cosmic/Space Lab
        this.labs.set('cosmic', {
            id: 'cosmic',
            name: '🌌 Cosmic Research Lab',
            description: 'Explore the universe with astrophysics and space science',
            unlockLevel: 35,
            theme: {
                primaryColor: '#9b59b6',
                secondaryColor: '#8e44ad',
                backgroundColor: 'linear-gradient(135deg, #0c0c1e 0%, #1a1a3a 50%, #0c0c1e 100%)',
                accentColor: '#f39c12'
            },
            elements: [
                'H', 'He', 'Li', 'Be', 'C', 'N', 'O', 'Ne', 'Mg', 'Si', 'Fe', 'Ni'
            ],
            specialItems: [
                { id: 'STAR', name: 'Star', symbol: '⭐', category: 'celestial', description: 'Nuclear fusion reactor' },
                { id: 'PLANET', name: 'Planet', symbol: '🪐', category: 'celestial', description: 'Orbiting celestial body' },
                { id: 'MOON', name: 'Moon', symbol: '🌙', category: 'celestial', description: 'Natural satellite' },
                { id: 'COMET', name: 'Comet', symbol: '☄️', category: 'celestial', description: 'Icy space wanderer' },
                { id: 'ASTEROID', name: 'Asteroid', symbol: '🪨', category: 'celestial', description: 'Rocky space debris' },
                { id: 'NEBULA', name: 'Nebula', symbol: '🌌', category: 'cosmic', description: 'Stellar nursery' },
                { id: 'BLACKHOLE', name: 'Black Hole', symbol: '🕳️', category: 'cosmic', description: 'Gravitational singularity' },
                { id: 'GALAXY', name: 'Galaxy', symbol: '🌌', category: 'cosmic', description: 'Collection of billions of stars' },
                { id: 'PLASMA', name: 'Plasma', symbol: '⚡', category: 'state', description: 'Fourth state of matter' },
                { id: 'ANTIMATTER', name: 'Antimatter', symbol: '⚛️', category: 'exotic', description: 'Mirror of normal matter' },
                { id: 'DARKMATTER', name: 'Dark Matter', symbol: '🌑', category: 'exotic', description: 'Invisible cosmic matter' },
                { id: 'WORMHOLE', name: 'Wormhole', symbol: '🌀', category: 'cosmic', description: 'Spacetime tunnel' }
            ],
            reactions: {
                'H+H': ['STAR'],
                'STAR+STAR': ['GALAXY'],
                'STAR': ['PLANET', 'NEBULA'],
                'PLANET': ['MOON'],
                'ASTEROID+PLANET': ['COMET'],
                'STAR+DARKMATTER': ['BLACKHOLE'],
                'BLACKHOLE+BLACKHOLE': ['WORMHOLE'],
                'H+ANTIMATTER': ['PLASMA'],
                'NEBULA+STAR': ['GALAXY']
            },
            funFacts: {
                'STAR': 'Our sun converts 4 million tons of matter into energy every second! ☀️',
                'BLACKHOLE': 'Time slows down near a black hole due to gravity! ⏰',
                'GALAXY': 'Our galaxy contains over 100 billion stars! 🌌'
            }
        });

        // Biological Lab
        this.labs.set('biological', {
            id: 'biological',
            name: '🧬 Biological Research Lab',
            description: 'Life sciences, genetics, and biotechnology',
            unlockLevel: 25,
            theme: {
                primaryColor: '#e74c3c',
                secondaryColor: '#c0392b',
                backgroundColor: 'linear-gradient(135deg, #1a0f0f 0%, #2d1b1b 50%, #1a0f0f 100%)',
                accentColor: '#f1c40f'
            },
            elements: [
                'C', 'H', 'O', 'N', 'P', 'S', 'Ca', 'K', 'Na', 'Mg', 'Fe', 'Zn'
            ],
            specialItems: [
                { id: 'DNA', name: 'DNA', symbol: '🧬', category: 'genetic', description: 'Genetic blueprint of life' },
                { id: 'RNA', name: 'RNA', symbol: '🧬', category: 'genetic', description: 'Genetic messenger' },
                { id: 'PROTEIN', name: 'Protein', symbol: '🥩', category: 'biomolecule', description: 'Life\'s building blocks' },
                { id: 'ENZYME', name: 'Enzyme', symbol: '⚗️', category: 'biomolecule', description: 'Biological catalyst' },
                { id: 'CELL', name: 'Cell', symbol: '🔬', category: 'biological', description: 'Basic unit of life' },
                { id: 'BACTERIA', name: 'Bacteria', symbol: '🦠', category: 'organism', description: 'Microscopic life form' },
                { id: 'VIRUS', name: 'Virus', symbol: '🦠', category: 'organism', description: 'Genetic parasite' },
                { id: 'ANTIBODY', name: 'Antibody', symbol: '🛡️', category: 'immune', description: 'Immune system defender' },
                { id: 'HORMONE', name: 'Hormone', symbol: '💊', category: 'biomolecule', description: 'Chemical messenger' },
                { id: 'NEURON', name: 'Neuron', symbol: '🧠', category: 'biological', description: 'Nerve cell' },
                { id: 'MUSCLE', name: 'Muscle', symbol: '💪', category: 'tissue', description: 'Contractile tissue' },
                { id: 'BLOOD', name: 'Blood', symbol: '🩸', category: 'fluid', description: 'Life-carrying fluid' }
            ],
            reactions: {
                'C+H+O+N+P': ['DNA'],
                'DNA': ['RNA'],
                'RNA': ['PROTEIN'],
                'PROTEIN': ['ENZYME'],
                'DNA+PROTEIN': ['CELL'],
                'CELL': ['BACTERIA'],
                'DNA+RNA': ['VIRUS'],
                'PROTEIN': ['ANTIBODY'],
                'CELL+CELL': ['MUSCLE'],
                'Fe+PROTEIN': ['BLOOD'],
                'CELL': ['NEURON'],
                'ENZYME+CELL': ['HORMONE']
            },
            funFacts: {
                'DNA': 'Your DNA is 99.9% identical to every other human\'s! 🧬',
                'BACTERIA': 'There are more bacterial cells in your body than human cells! 🦠',
                'NEURON': 'Your brain has about 86 billion neurons! 🧠'
            }
        });
    }

    // Get lab information
    getLab(labId) {
        return this.labs.get(labId);
    }

    // Get all available labs
    getAllLabs() {
        return Array.from(this.labs.values());
    }

    // Check if lab is unlocked
    isLabUnlocked(labId, playerLevel) {
        const lab = this.labs.get(labId);
        return lab && playerLevel >= lab.unlockLevel;
    }

    // Get unlocked labs for player level
    getUnlockedLabs(playerLevel) {
        return this.getAllLabs().filter(lab => playerLevel >= lab.unlockLevel);
    }

    // Get lab-specific elements
    getLabElements(labId) {
        const lab = this.labs.get(labId);
        return lab ? [...lab.elements, ...lab.specialItems] : [];
    }

    // Get lab reactions
    getLabReactions(labId) {
        const lab = this.labs.get(labId);
        return lab ? lab.reactions : {};
    }

    // Get lab theme
    getLabTheme(labId) {
        const lab = this.labs.get(labId);
        return lab ? lab.theme : null;
    }

    // Get lab fun facts
    getLabFunFacts(labId) {
        const lab = this.labs.get(labId);
        return lab ? lab.funFacts || {} : {};
    }

    // Check if element belongs to lab
    isElementInLab(labId, elementId) {
        const lab = this.labs.get(labId);
        if (!lab) return false;
        
        return lab.elements.includes(elementId) || 
               lab.specialItems.some(item => item.id === elementId);
    }

    // Get element from lab
    getLabElement(labId, elementId) {
        const lab = this.labs.get(labId);
        if (!lab) return null;
        
        // Check special items first
        const specialItem = lab.specialItems.find(item => item.id === elementId);
        if (specialItem) return specialItem;
        
        // Check regular elements
        if (lab.elements.includes(elementId)) {
            // Return basic element info (would be enhanced by chemical database)
            return { id: elementId, symbol: elementId, category: 'element' };
        }
        
        return null;
    }

    // Apply lab theme to UI
    applyLabTheme(labId) {
        const theme = this.getLabTheme(labId);
        if (!theme) return;
        
        const root = document.documentElement;
        root.style.setProperty('--lab-primary', theme.primaryColor);
        root.style.setProperty('--lab-secondary', theme.secondaryColor);
        root.style.setProperty('--lab-accent', theme.accentColor);
        
        // Apply background
        document.body.style.background = theme.backgroundColor;
        
        // Add lab-specific class
        document.body.className = document.body.className.replace(/theme-\w+/g, '');
        document.body.classList.add(`theme-${labId}`);
    }
}

// Create global lab manager instance
window.labManager = new LabManager();
