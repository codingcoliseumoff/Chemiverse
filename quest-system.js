// Quest System for Chemiverse - Mini Objectives and Challenges
class QuestSystem {
    constructor() {
        this.activeQuests = new Set();
        this.completedQuests = new Set();
        this.availableQuests = new Map();
        this.questProgress = new Map();
        this.questRewards = new Map();
        
        this.initializeQuests();
        this.loadQuestProgress();
    }

    initializeQuests() {
        // Define all available quests with their requirements and rewards
        const quests = [
            // Basic Chemistry Quests
            {
                id: 'water_synthesis',
                name: 'First Drop',
                description: 'Synthesize Water (H₂O)',
                category: 'basic',
                rarity: 'common',
                requirements: {
                    type: 'synthesis',
                    target: 'H2O',
                    conditions: []
                },
                rewards: {
                    xp: 50,
                    elements: ['Li'],
                    title: 'Water Maker'
                },
                unlockLevel: 1
            },
            {
                id: 'carbon_dioxide',
                name: 'Greenhouse Effect',
                description: 'Create Carbon Dioxide (CO₂)',
                category: 'basic',
                rarity: 'common',
                requirements: {
                    type: 'synthesis',
                    target: 'CO2',
                    conditions: []
                },
                rewards: {
                    xp: 75,
                    elements: ['Ne'],
                    title: 'Atmospheric Chemist'
                },
                unlockLevel: 2
            },
            {
                id: 'methane_creation',
                name: 'Natural Gas',
                description: 'Synthesize Methane (CH₄)',
                category: 'basic',
                rarity: 'common',
                requirements: {
                    type: 'synthesis',
                    target: 'CH4',
                    conditions: []
                },
                rewards: {
                    xp: 100,
                    elements: ['B'],
                    title: 'Organic Pioneer'
                },
                unlockLevel: 3
            },

            // Beginner Quests (Level 1-5)
            {
                id: 'first_reaction',
                name: 'First Reaction',
                description: 'Perform your very first chemical reaction',
                category: 'tutorial',
                rarity: 'common',
                requirements: {
                    type: 'reaction_count',
                    target: 1
                },
                rewards: {
                    xp: 25,
                    elements: ['He'],
                    title: 'Novice Chemist'
                },
                unlockLevel: 1
            },
            {
                id: 'salt_formation',
                name: 'Table Salt',
                description: 'Create Sodium Chloride (NaCl)',
                category: 'basic',
                rarity: 'common',
                requirements: {
                    type: 'synthesis',
                    target: 'NaCl',
                    conditions: []
                },
                rewards: {
                    xp: 50,
                    elements: ['Cl'],
                    title: 'Salt Maker'
                },
                unlockLevel: 2
            },
            {
                id: 'oxygen_discovery',
                name: 'Breath of Life',
                description: 'Discover Oxygen gas (O₂)',
                category: 'basic',
                rarity: 'common',
                requirements: {
                    type: 'synthesis',
                    target: 'O2',
                    conditions: []
                },
                rewards: {
                    xp: 75,
                    elements: ['F'],
                    title: 'Gas Explorer'
                },
                unlockLevel: 3
            },
            {
                id: 'acid_base',
                name: 'pH Explorer',
                description: 'Create both an acid (HCl) and a base (NaOH)',
                category: 'basic',
                rarity: 'common',
                requirements: {
                    type: 'synthesis_multiple',
                    targets: ['HCl', 'NaOH'],
                    count: 2
                },
                rewards: {
                    xp: 150,
                    elements: ['Mg', 'Al'],
                    title: 'pH Master'
                },
                unlockLevel: 4
            },
            {
                id: 'five_compounds',
                name: 'Compound Collector',
                description: 'Discover 5 different compounds',
                category: 'discovery',
                rarity: 'common',
                requirements: {
                    type: 'discovery_count',
                    target: 5,
                    itemType: 'compound'
                },
                rewards: {
                    xp: 200,
                    elements: ['Si', 'P'],
                    title: 'Compound Hunter'
                },
                unlockLevel: 5
            },

            // Intermediate Quests (Level 6-15)
            {
                id: 'organic_pioneer',
                name: 'Organic Chemistry',
                description: 'Create your first organic compound (Ethanol)',
                category: 'organic',
                rarity: 'rare',
                requirements: {
                    type: 'synthesis',
                    target: 'C2H5OH',
                    conditions: ['catalyst']
                },
                rewards: {
                    xp: 300,
                    elements: ['S', 'Cl'],
                    title: 'Organic Chemist'
                },
                unlockLevel: 6
            },
            {
                id: 'metal_alloy',
                name: 'Alloy Master',
                description: 'Create a metal alloy (Bronze)',
                category: 'materials',
                rarity: 'rare',
                requirements: {
                    type: 'synthesis',
                    target: 'Bronze',
                    conditions: ['heat']
                },
                rewards: {
                    xp: 400,
                    elements: ['Cu', 'Zn'],
                    title: 'Metallurgist'
                },
                unlockLevel: 8
            },
            {
                id: 'polymer_creation',
                name: 'Plastic Fantastic',
                description: 'Synthesize a polymer (Polyethylene)',
                category: 'materials',
                rarity: 'rare',
                requirements: {
                    type: 'synthesis',
                    target: 'Polyethylene',
                    conditions: ['pressure', 'catalyst']
                },
                rewards: {
                    xp: 500,
                    elements: ['Br', 'Kr'],
                    title: 'Polymer Scientist'
                },
                unlockLevel: 10
            },
            {
                id: 'explosive_chemistry',
                name: 'Controlled Explosion',
                description: 'Create TNT (C₇H₅N₃O₆)',
                category: 'advanced',
                rarity: 'rare',
                requirements: {
                    type: 'synthesis',
                    target: 'C7H5N3O6',
                    conditions: ['heat', 'catalyst']
                },
                rewards: {
                    xp: 600,
                    elements: ['Rb', 'Sr'],
                    title: 'Explosives Expert'
                },
                unlockLevel: 12
            },
            {
                id: 'twenty_elements',
                name: 'Element Enthusiast',
                description: 'Unlock 20 different elements',
                category: 'discovery',
                rarity: 'rare',
                requirements: {
                    type: 'element_count',
                    target: 20
                },
                rewards: {
                    xp: 750,
                    elements: ['Y', 'Zr'],
                    title: 'Element Collector'
                },
                unlockLevel: 15
            },

            // Advanced Quests (Level 16-25)
            {
                id: 'diamond_synthesis',
                name: 'Pressure Makes Diamonds',
                description: 'Create Diamond from Carbon under extreme pressure',
                category: 'advanced',
                rarity: 'exotic',
                requirements: {
                    type: 'synthesis',
                    target: 'Diamond',
                    conditions: ['pressure', 'heat']
                },
                rewards: {
                    xp: 1000,
                    elements: ['Nb', 'Mo'],
                    title: 'Diamond Maker'
                },
                unlockLevel: 16
            },
            {
                id: 'pharmaceutical',
                name: 'Medicine Maker',
                description: 'Synthesize Aspirin (C₉H₈O₄)',
                category: 'pharmaceutical',
                rarity: 'exotic',
                requirements: {
                    type: 'synthesis',
                    target: 'C9H8O4',
                    conditions: ['heat', 'catalyst']
                },
                rewards: {
                    xp: 1200,
                    elements: ['Tc', 'Ru'],
                    title: 'Pharmaceutical Chemist'
                },
                unlockLevel: 18
            },
            {
                id: 'superconductor',
                name: 'Zero Resistance',
                description: 'Create a high-temperature superconductor',
                category: 'advanced',
                rarity: 'exotic',
                requirements: {
                    type: 'synthesis',
                    target: 'YBa2Cu3O7',
                    conditions: ['heat', 'pressure']
                },
                rewards: {
                    xp: 1500,
                    elements: ['Rh', 'Pd'],
                    title: 'Superconductor Engineer'
                },
                unlockLevel: 20
            },
            {
                id: 'fifty_compounds',
                name: 'Compound Master',
                description: 'Discover 50 different compounds',
                category: 'discovery',
                rarity: 'exotic',
                requirements: {
                    type: 'discovery_count',
                    target: 50,
                    itemType: 'compound'
                },
                rewards: {
                    xp: 2000,
                    elements: ['Ag', 'Cd'],
                    title: 'Synthesis Master'
                },
                unlockLevel: 22
            },
            {
                id: 'nuclear_chemistry',
                name: 'Nuclear Pioneer',
                description: 'Create a radioactive isotope (Uranium-235)',
                category: 'nuclear',
                rarity: 'exotic',
                requirements: {
                    type: 'synthesis',
                    target: 'U235',
                    conditions: ['extreme_pressure']
                },
                rewards: {
                    xp: 2500,
                    elements: ['In', 'Sn'],
                    title: 'Nuclear Chemist'
                },
                unlockLevel: 25
            },


            // Expert Quests (Level 26-35)
            {
                id: 'nanotechnology',
                name: 'Nano Engineer',
                description: 'Create Carbon Nanotubes',
                category: 'nanotechnology',
                rarity: 'mythical',
                requirements: {
                    type: 'synthesis',
                    target: 'Carbon_Nanotubes',
                    conditions: ['extreme_heat', 'catalyst']
                },
                rewards: {
                    xp: 3000,
                    elements: ['Sb', 'Te'],
                    title: 'Nanotechnology Expert'
                },
                unlockLevel: 26
            },
            {
                id: 'quantum_dots',
                name: 'Quantum Mechanics',
                description: 'Synthesize Quantum Dots',
                category: 'quantum',
                rarity: 'mythical',
                requirements: {
                    type: 'synthesis',
                    target: 'Quantum_Dots',
                    conditions: ['extreme_pressure', 'catalyst']
                },
                rewards: {
                    xp: 3500,
                    elements: ['I', 'Xe'],
                    title: 'Quantum Engineer'
                },
                unlockLevel: 28
            },
            {
                id: 'fusion_reaction',
                name: 'Stellar Fusion',
                description: 'Achieve nuclear fusion (Deuterium + Tritium → Helium)',
                category: 'nuclear',
                rarity: 'mythical',
                requirements: {
                    type: 'fusion',
                    reactants: {'D': 1, 'T': 1},
                    products: {'He4': 1},
                    conditions: ['extreme_heat', 'extreme_pressure']
                },
                rewards: {
                    xp: 4000,
                    elements: ['Cs', 'Ba'],
                    title: 'Fusion Master'
                },
                unlockLevel: 30
            },
            {
                id: 'hundred_compounds',
                name: 'Century of Compounds',
                description: 'Discover 100 different compounds',
                category: 'discovery',
                rarity: 'mythical',
                requirements: {
                    type: 'discovery_count',
                    target: 100,
                    itemType: 'compound'
                },
                rewards: {
                    xp: 5000,
                    elements: ['La', 'Ce', 'Pr', 'Nd'],
                    title: 'Master Synthesist'
                },
                unlockLevel: 32
            },
            {
                id: 'antimatter_creation',
                name: 'Mirror Universe',
                description: 'Create Antimatter (Positron)',
                category: 'particle_physics',
                rarity: 'mythical',
                requirements: {
                    type: 'synthesis',
                    target: 'Positron',
                    conditions: ['particle_accelerator']
                },
                rewards: {
                    xp: 6000,
                    elements: ['Pm', 'Sm'],
                    title: 'Antimatter Physicist'
                },
                unlockLevel: 35
            },

            // End-Game Quests (Level 36-50)
            {
                id: 'higgs_boson',
                name: 'God Particle',
                description: 'Discover the Higgs Boson',
                category: 'particle_physics',
                rarity: 'mythical',
                requirements: {
                    type: 'synthesis',
                    target: 'Higgs_Boson',
                    conditions: ['particle_accelerator', 'extreme_energy']
                },
                rewards: {
                    xp: 7500,
                    elements: ['Eu', 'Gd'],
                    title: 'Particle Physics Master'
                },
                unlockLevel: 36
            },
            {
                id: 'dark_matter',
                name: 'Dark Side',
                description: 'Synthesize Dark Matter analog',
                category: 'theoretical',
                rarity: 'mythical',
                requirements: {
                    type: 'synthesis',
                    target: 'Dark_Matter',
                    conditions: ['extreme_conditions']
                },
                rewards: {
                    xp: 8000,
                    elements: ['Tb', 'Dy'],
                    title: 'Dark Matter Theorist'
                },
                unlockLevel: 38
            },
            {
                id: 'room_temperature_superconductor',
                name: 'Holy Grail',
                description: 'Create a room-temperature superconductor',
                category: 'materials',
                rarity: 'mythical',
                requirements: {
                    type: 'synthesis',
                    target: 'RT_Superconductor',
                    conditions: ['extreme_pressure', 'catalyst']
                },
                rewards: {
                    xp: 10000,
                    elements: ['Ho', 'Er'],
                    title: 'Materials Science Revolutionary'
                },
                unlockLevel: 40
            },
            {
                id: 'artificial_element',
                name: 'Element Creator',
                description: 'Synthesize a new artificial element (Element 119)',
                category: 'nuclear',
                rarity: 'mythical',
                requirements: {
                    type: 'synthesis',
                    target: 'Element_119',
                    conditions: ['particle_accelerator', 'extreme_energy']
                },
                rewards: {
                    xp: 12000,
                    elements: ['Tm', 'Yb'],
                    title: 'Element Creator'
                },
                unlockLevel: 42
            },
            {
                id: 'time_crystal',
                name: 'Temporal Engineer',
                description: 'Create a Time Crystal',
                category: 'theoretical',
                rarity: 'mythical',
                requirements: {
                    type: 'synthesis',
                    target: 'Time_Crystal',
                    conditions: ['extreme_conditions', 'quantum_field']
                },
                rewards: {
                    xp: 15000,
                    elements: ['Lu', 'Hf'],
                    title: 'Time Engineer'
                },
                unlockLevel: 45
            },

            // Ultimate Challenge Quests
            {
                id: 'reaction_master',
                name: 'Reaction Master',
                description: 'Perform 500 successful reactions',
                category: 'challenge',
                rarity: 'mythical',
                requirements: {
                    type: 'reaction_count',
                    target: 500
                },
                rewards: {
                    xp: 5000,
                    title: 'Reaction Master',
                    specialReward: 'All conditions unlocked'
                },
                unlockLevel: 20
            },
            {
                id: 'element_collector',
                name: 'Element Master',
                description: 'Unlock all 118 elements',
                category: 'challenge',
                rarity: 'mythical',
                requirements: {
                    type: 'element_count',
                    target: 118
                },
                rewards: {
                    xp: 20000,
                    title: 'Element Master',
                    specialReward: 'Prestige Mode Unlocked'
                },
                unlockLevel: 35
            },
            {
                id: 'grand_master',
                name: 'Grand Master Chemist',
                description: 'Discover 200 different compounds',
                category: 'challenge',
                rarity: 'mythical',
                requirements: {
                    type: 'discovery_count',
                    target: 200,
                    itemType: 'compound'
                },
                rewards: {
                    xp: 25000,
                    elements: ['Ta', 'W', 'Re', 'Os'],
                    title: 'Grand Master Chemist'
                },
                unlockLevel: 40
            },
            {
                id: 'chemistry_god',
                name: 'Chemistry Deity',
                description: 'Reach level 50 and complete all other quests',
                category: 'ultimate',
                rarity: 'mythical',
                requirements: {
                    type: 'level_and_quests',
                    level: 50,
                    completedQuests: 45
                },
                rewards: {
                    xp: 50000,
                    elements: ['Ir', 'Pt', 'Au', 'Hg'],
                    title: 'Chemistry Deity',
                    specialReward: 'Infinite Mode Unlocked'
                },
                unlockLevel: 50
            },

            // Additional Fun and Educational Quests
            {
                id: 'hydroxide_ion',
                name: 'Basic Chemistry',
                description: 'Create Hydroxide Ion (OH⁻) with exact stoichiometry',
                category: 'basic',
                rarity: 'common',
                requirements: {
                    type: 'synthesis',
                    target: 'OH',
                    conditions: []
                },
                rewards: {
                    xp: 40,
                    elements: ['Na'],
                    title: 'Ion Explorer'
                },
                unlockLevel: 1
            },
            {
                id: 'hydrogen_peroxide',
                name: 'Bleaching Agent',
                description: 'Synthesize Hydrogen Peroxide (H₂O₂)',
                category: 'basic',
                rarity: 'common',
                requirements: {
                    type: 'synthesis',
                    target: 'H2O2',
                    conditions: []
                },
                rewards: {
                    xp: 80,
                    elements: ['K'],
                    title: 'Peroxide Producer'
                },
                unlockLevel: 3
            },
            {
                id: 'ammonia_synthesis',
                name: 'Haber Process',
                description: 'Create Ammonia (NH₃) - Essential for fertilizers',
                category: 'industrial',
                rarity: 'common',
                requirements: {
                    type: 'synthesis',
                    target: 'NH3',
                    conditions: ['pressure', 'catalyst']
                },
                rewards: {
                    xp: 120,
                    elements: ['Ca'],
                    title: 'Industrial Chemist'
                },
                unlockLevel: 4
            },
            {
                id: 'ten_reactions',
                name: 'Reaction Enthusiast',
                description: 'Perform 10 successful chemical reactions',
                category: 'challenge',
                rarity: 'common',
                requirements: {
                    type: 'reaction_count',
                    target: 10
                },
                rewards: {
                    xp: 150,
                    elements: ['Sc', 'Ti'],
                    title: 'Reaction Enthusiast'
                },
                unlockLevel: 3
            },
            {
                id: 'carbon_monoxide',
                name: 'Incomplete Combustion',
                description: 'Create Carbon Monoxide (CO)',
                category: 'basic',
                rarity: 'common',
                requirements: {
                    type: 'synthesis',
                    target: 'CO',
                    conditions: []
                },
                rewards: {
                    xp: 60,
                    elements: ['V'],
                    title: 'Combustion Expert'
                },
                unlockLevel: 2
            },
            {
                id: 'glucose_synthesis',
                name: 'Sweet Success',
                description: 'Synthesize Glucose (C₆H₁₂O₆) - The sugar of life',
                category: 'organic',
                rarity: 'rare',
                requirements: {
                    type: 'synthesis',
                    target: 'C6H12O6',
                    conditions: ['catalyst']
                },
                rewards: {
                    xp: 350,
                    elements: ['Cr', 'Mn'],
                    title: 'Biochemist'
                },
                unlockLevel: 7
            },
            {
                id: 'caffeine_creation',
                name: 'Morning Fuel',
                description: 'Create Caffeine (C₈H₁₀N₄O₂) - The world\'s favorite stimulant',
                category: 'organic',
                rarity: 'rare',
                requirements: {
                    type: 'synthesis',
                    target: 'C8H10N4O2',
                    conditions: ['heat', 'catalyst']
                },
                rewards: {
                    xp: 450,
                    elements: ['Fe', 'Co'],
                    title: 'Stimulant Synthesizer'
                },
                unlockLevel: 9
            },
            {
                id: 'dna_base_pairs',
                name: 'Building Blocks of Life',
                description: 'Create all four DNA bases: Adenine, Thymine, Guanine, Cytosine',
                category: 'biochemistry',
                rarity: 'rare',
                requirements: {
                    type: 'synthesis_multiple',
                    targets: ['C5H5N5', 'C5H6N2O2', 'C5H5N5O', 'C4H5N3O'],
                    count: 4
                },
                rewards: {
                    xp: 800,
                    elements: ['Ni', 'Cu', 'Zn', 'Ga'],
                    title: 'DNA Architect'
                },
                unlockLevel: 15
            },
            {
                id: 'vitamin_c',
                name: 'Scurvy Prevention',
                description: 'Synthesize Vitamin C (C₆H₈O₆)',
                category: 'biochemistry',
                rarity: 'rare',
                requirements: {
                    type: 'synthesis',
                    target: 'C6H8O6',
                    conditions: ['catalyst']
                },
                rewards: {
                    xp: 300,
                    elements: ['Ge', 'As'],
                    title: 'Vitamin Synthesizer'
                },
                unlockLevel: 8
            },
            {
                id: 'penicillin_synthesis',
                name: 'Wonder Drug',
                description: 'Create Penicillin (C₁₆H₁₈N₂O₄S) - The first antibiotic',
                category: 'pharmaceutical',
                rarity: 'exotic',
                requirements: {
                    type: 'synthesis',
                    target: 'C16H18N2O4S',
                    conditions: ['heat', 'catalyst', 'pressure']
                },
                rewards: {
                    xp: 1500,
                    elements: ['Se', 'Br'],
                    title: 'Antibiotic Pioneer'
                },
                unlockLevel: 20
            },
            {
                id: 'ozone_creation',
                name: 'Atmospheric Shield',
                description: 'Create Ozone (O₃) - Earth\'s UV protector',
                category: 'atmospheric',
                rarity: 'rare',
                requirements: {
                    type: 'synthesis',
                    target: 'O3',
                    conditions: ['extreme_energy']
                },
                rewards: {
                    xp: 400,
                    elements: ['Kr', 'Rb'],
                    title: 'Atmospheric Scientist'
                },
                unlockLevel: 11
            },
            {
                id: 'plastic_polymer',
                name: 'Plastic Revolution',
                description: 'Create Polyethylene (C₂H₄)ₙ - The most common plastic',
                category: 'materials',
                rarity: 'rare',
                requirements: {
                    type: 'synthesis',
                    target: 'Polyethylene',
                    conditions: ['pressure', 'catalyst', 'heat']
                },
                rewards: {
                    xp: 600,
                    elements: ['Sr', 'Y'],
                    title: 'Polymer Engineer'
                },
                unlockLevel: 13
            },
            {
                id: 'rocket_fuel',
                name: 'To the Stars',
                description: 'Create Hydrazine (N₂H₄) - Rocket propellant',
                category: 'aerospace',
                rarity: 'exotic',
                requirements: {
                    type: 'synthesis',
                    target: 'N2H4',
                    conditions: ['heat', 'catalyst']
                },
                rewards: {
                    xp: 1000,
                    elements: ['Zr', 'Nb'],
                    title: 'Rocket Scientist'
                },
                unlockLevel: 17
            },
            {
                id: 'laughing_gas',
                name: 'Dental Anesthetic',
                description: 'Create Nitrous Oxide (N₂O) - Laughing gas',
                category: 'medical',
                rarity: 'common',
                requirements: {
                    type: 'synthesis',
                    target: 'N2O',
                    conditions: ['heat']
                },
                rewards: {
                    xp: 90,
                    elements: ['Mo'],
                    title: 'Anesthesiologist'
                },
                unlockLevel: 5
            },
            {
                id: 'soap_making',
                name: 'Clean Chemistry',
                description: 'Create Sodium Stearate (C₁₈H₃₅NaO₂) - Basic soap',
                category: 'household',
                rarity: 'common',
                requirements: {
                    type: 'synthesis',
                    target: 'C18H35NaO2',
                    conditions: ['heat']
                },
                rewards: {
                    xp: 200,
                    elements: ['Tc', 'Ru'],
                    title: 'Soap Maker'
                },
                unlockLevel: 6
            },
            {
                id: 'photosynthesis_mimic',
                name: 'Artificial Leaf',
                description: 'Recreate photosynthesis: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂',
                category: 'biochemistry',
                rarity: 'exotic',
                requirements: {
                    type: 'complex_reaction',
                    reactants: {'CO2': 6, 'H2O': 6},
                    products: {'C6H12O6': 1, 'O2': 6},
                    conditions: ['catalyst', 'light']
                },
                rewards: {
                    xp: 2000,
                    elements: ['Rh', 'Pd', 'Ag'],
                    title: 'Photosynthesis Engineer'
                },
                unlockLevel: 25
            },
            {
                id: 'fifty_reactions',
                name: 'Reaction Master',
                description: 'Perform 50 successful chemical reactions',
                category: 'challenge',
                rarity: 'rare',
                requirements: {
                    type: 'reaction_count',
                    target: 50
                },
                rewards: {
                    xp: 500,
                    elements: ['Cd', 'In', 'Sn'],
                    title: 'Reaction Master'
                },
                unlockLevel: 10
            },
            {
                id: 'hundred_reactions',
                name: 'Chemical Virtuoso',
                description: 'Perform 100 successful chemical reactions',
                category: 'challenge',
                rarity: 'exotic',
                requirements: {
                    type: 'reaction_count',
                    target: 100
                },
                rewards: {
                    xp: 1200,
                    elements: ['Sb', 'Te', 'I'],
                    title: 'Chemical Virtuoso'
                },
                unlockLevel: 15
            },
            {
                id: 'rare_earth_collector',
                name: 'Lanthanide Hunter',
                description: 'Unlock 5 rare earth elements (Lanthanides)',
                category: 'discovery',
                rarity: 'exotic',
                requirements: {
                    type: 'element_count_category',
                    target: 5,
                    category: 'lanthanide'
                },
                rewards: {
                    xp: 1500,
                    elements: ['Xe', 'Cs', 'Ba'],
                    title: 'Rare Earth Specialist'
                },
                unlockLevel: 22
            },
            {
                id: 'noble_gas_collection',
                name: 'Noble Collection',
                description: 'Unlock all 6 noble gases',
                category: 'discovery',
                rarity: 'rare',
                requirements: {
                    type: 'element_count_category',
                    target: 6,
                    category: 'noble-gas'
                },
                rewards: {
                    xp: 800,
                    elements: ['La', 'Ce'],
                    title: 'Noble Gas Collector'
                },
                unlockLevel: 18
            }

        ];

        // Initialize quest maps
        quests.forEach(quest => {
            this.availableQuests.set(quest.id, quest);
            this.questProgress.set(quest.id, { progress: 0, completed: false });
        });
    }

    // Get quests available for current level
    getAvailableQuests(playerLevel) {
        const available = [];
        
        for (const [questId, quest] of this.availableQuests) {
            if (playerLevel >= quest.unlockLevel && 
                !this.completedQuests.has(questId) && 
                !this.activeQuests.has(questId)) {
                available.push(quest);
            }
        }
        
        return available.sort((a, b) => a.unlockLevel - b.unlockLevel);
    }

    // Get active quests
    getActiveQuests() {
        const active = [];
        
        for (const questId of this.activeQuests) {
            const quest = this.availableQuests.get(questId);
            const progress = this.questProgress.get(questId);
            
            if (quest) {
                active.push({
                    ...quest,
                    progress: progress.progress,
                    maxProgress: this.getQuestMaxProgress(quest)
                });
            }
        }
        
        return active;
    }

    // Get completed quests
    getCompletedQuests() {
        const completed = [];
        
        for (const questId of this.completedQuests) {
            const quest = this.availableQuests.get(questId);
            if (quest) {
                completed.push(quest);
            }
        }
        
        return completed;
    }

    // Start a quest
    startQuest(questId) {
        const quest = this.availableQuests.get(questId);
        if (!quest) return false;
        
        if (!window.gameEngine || window.gameEngine.level < quest.unlockLevel) {
            return false;
        }
        
        if (this.completedQuests.has(questId) || this.activeQuests.has(questId)) {
            return false;
        }
        
        this.activeQuests.add(questId);
        this.saveQuestProgress();
        
        // Notify UI
        if (window.uiController) {
            window.uiController.showNotification(
                `Quest Started: ${quest.name}`, 
                'quest-start', 
                3000
            );
        }
        
        return true;
    }

    // Check quest progress after a reaction or discovery
    checkQuestProgress(eventType, eventData) {
        const updatedQuests = [];
        
        for (const questId of this.activeQuests) {
            const quest = this.availableQuests.get(questId);
            const progress = this.questProgress.get(questId);
            
            if (!quest || progress.completed) continue;
            
            let progressMade = false;
            
            switch (quest.requirements.type) {
                case 'synthesis':
                    if (eventType === 'synthesis' && 
                        (eventData.target === quest.requirements.target ||
                         eventData.products?.some(p => p.formula === quest.requirements.target))) {
                        
                        // Check if required conditions are met
                        if (this.checkConditions(quest.requirements.conditions, eventData.conditions)) {
                            progress.progress = 1;
                            progressMade = true;
                        }
                    }
                    break;

                case 'synthesis_multiple':
                    if (eventType === 'synthesis') {
                        // Track multiple synthesis targets
                        if (!progress.synthesized) progress.synthesized = new Set();
                        
                        if (quest.requirements.targets.includes(eventData.target) ||
                            eventData.products?.some(p => quest.requirements.targets.includes(p.formula))) {
                            
                            const target = eventData.target || eventData.products.find(p => 
                                quest.requirements.targets.includes(p.formula)).formula;
                            progress.synthesized.add(target);
                            progress.progress = progress.synthesized.size;
                            progressMade = true;
                        }
                    }
                    break;
                    
                case 'discovery_count':
                    if (eventType === 'discovery') {
                        const currentCount = this.getDiscoveryCount(quest.requirements.itemType);
                        progress.progress = currentCount;
                        progressMade = true;
                    }
                    break;
                    
                case 'reaction_count':
                    if (eventType === 'reaction') {
                        progress.progress = eventData.totalReactions || 0;
                        progressMade = true;
                    }
                    break;
                    
                case 'element_count':
                    if (eventType === 'element_unlock') {
                        progress.progress = eventData.totalElements || 0;
                        progressMade = true;
                    }
                    break;

                case 'element_count_category':
                    if (eventType === 'element_unlock') {
                        const categoryCount = this.getElementCountByCategory(quest.requirements.category);
                        progress.progress = categoryCount;
                        progressMade = true;
                    }
                    break;

                case 'fusion':
                    if (eventType === 'fusion' && this.checkFusionReaction(quest, eventData)) {
                        progress.progress = 1;
                        progressMade = true;
                    }
                    break;

                case 'level_and_quests':
                    if (eventType === 'level_up' || eventType === 'quest_complete') {
                        const playerLevel = window.gameEngine?.level || 1;
                        const completedCount = this.completedQuests.size;
                        
                        if (playerLevel >= quest.requirements.level && 
                            completedCount >= quest.requirements.completedQuests) {
                            progress.progress = 1;
                            progressMade = true;
                        }
                    }
                    break;
                    
                case 'complex_reaction':
                    if (eventType === 'synthesis' && this.checkComplexReaction(quest, eventData)) {
                        progress.progress = 1;
                        progressMade = true;
                    }
                    break;
            }
            
            // Check if quest is completed
            if (progressMade && progress.progress >= this.getQuestMaxProgress(quest)) {
                this.completeQuest(questId);
                updatedQuests.push(questId);
            }
        }
        
        if (updatedQuests.length > 0) {
            this.saveQuestProgress();
        }
        
        return updatedQuests;
    }

    // Complete a quest and give rewards
    completeQuest(questId) {
        const quest = this.availableQuests.get(questId);
        if (!quest) return false;
        
        this.activeQuests.delete(questId);
        this.completedQuests.add(questId);
        this.questProgress.get(questId).completed = true;
        
        // Give rewards
        this.giveQuestRewards(quest);
        
        // Trigger quest completion event for other quests that depend on completion count
        this.checkQuestProgress('quest_complete', {
            completedQuest: questId,
            totalCompleted: this.completedQuests.size
        });
        
        // Notify UI
        if (window.uiController) {
            window.uiController.showQuestComplete(quest);
        }
        
        return true;
    }

    // Give quest rewards to player
    giveQuestRewards(quest) {
        if (!window.gameEngine) return;
        
        const rewards = quest.rewards;
        
        // Give XP
        if (rewards.xp) {
            window.gameEngine.awardXP(rewards.xp, `Quest: ${quest.name}`);
        }
        
        // Unlock elements
        if (rewards.elements) {
            rewards.elements.forEach(element => {
                if (window.chemicalDB && window.chemicalDB.unlockElement) {
                    window.chemicalDB.unlockElement(element);
                }
                window.gameEngine.addToInventory(element, {
                    id: element,
                    name: element,
                    symbol: element,
                    type: 'element'
                });
            });
        }
        
        // Set title
        if (rewards.title) {
            // Store player title (could be displayed in UI)
            localStorage.setItem('chemiverse-player-title', rewards.title);
        }
        
        // Special rewards
        if (rewards.specialReward) {
            this.handleSpecialReward(rewards.specialReward);
        }
        
    }

    // Handle special rewards
    handleSpecialReward(reward) {
        switch (reward) {
            case 'All conditions unlocked':
                // Unlock all reaction conditions
                localStorage.setItem('chemiverse-all-conditions-unlocked', 'true');
                break;
                
            case 'Prestige Mode Unlocked':
                localStorage.setItem('chemiverse-prestige-unlocked', 'true');
                break;
                
            case 'Unlock Quantum Lab':
                localStorage.setItem('chemiverse-quantum-lab-unlocked', 'true');
                break;
        }
    }

    // Helper methods
    checkConditions(requiredConditions, activeConditions) {
        if (!requiredConditions || requiredConditions.length === 0) return true;
        
        return requiredConditions.every(condition => 
            activeConditions && activeConditions.includes(condition)
        );
    }

    checkComplexReaction(quest, eventData) {
        const req = quest.requirements;
        
        // Check reactants
        if (req.reactants) {
            for (const [element, count] of Object.entries(req.reactants)) {
                if (!eventData.reactants || eventData.reactants[element] !== count) {
                    return false;
                }
            }
        }
        
        // Check products
        if (req.products) {
            for (const [element, count] of Object.entries(req.products)) {
                if (!eventData.products || 
                    !eventData.products.some(p => p.formula === element)) {
                    return false;
                }
            }
        }
        
        // Check conditions
        return this.checkConditions(req.conditions, eventData.conditions);
    }

    checkFusionReaction(quest, eventData) {
        const req = quest.requirements;
        
        // Check reactants
        if (req.reactants) {
            for (const [element, count] of Object.entries(req.reactants)) {
                if (!eventData.reactants || eventData.reactants[element] !== count) {
                    return false;
                }
            }
        }
        
        // Check products
        if (req.products) {
            for (const [element, count] of Object.entries(req.products)) {
                if (!eventData.products || 
                    !eventData.products.some(p => p.formula === element)) {
                    return false;
                }
            }
        }
        
        // Check conditions
        return this.checkConditions(req.conditions, eventData.conditions);
    }

    getQuestMaxProgress(quest) {
        switch (quest.requirements.type) {
            case 'synthesis':
            case 'complex_reaction':
            case 'fusion':
            case 'level_and_quests':
                return 1;
            case 'synthesis_multiple':
                return quest.requirements.count || quest.requirements.targets?.length || 1;
            case 'discovery_count':
            case 'reaction_count':
            case 'element_count':
            case 'element_count_category':
                return quest.requirements.target;
            default:
                return 1;
        }
    }

    getDiscoveryCount(itemType) {
        if (!window.gameEngine) return 0;
        
        if (itemType === 'compound') {
            // Count discovered compounds
            return Array.from(window.gameEngine.discoveredItems).filter(itemId => {
                const item = window.chemicalDB?.getAllItems()?.[itemId];
                return item && item.type === 'compound';
            }).length;
        }
        
        return window.gameEngine.discoveredItems.size;
    }

    getElementCountByCategory(category) {
        if (!window.gameEngine || !window.chemicalDB) return 0;
        
        const unlockedElements = Array.from(window.chemicalDB.unlockedElements || []);
        const periodicData = window.chemicalAPI?.getPeriodicTableData() || {};
        
        return unlockedElements.filter(elementSymbol => {
            const elementData = periodicData[elementSymbol];
            return elementData && elementData.category === category;
        }).length;
    }

    // Get quest rarity color
    getRarityColor(rarity) {
        const colors = {
            'common': '#4CAF50',      // Green
            'rare': '#2196F3',        // Blue  
            'exotic': '#9C27B0',      // Purple
            'mythical': '#FF9800'     // Orange/Gold
        };
        return colors[rarity] || colors.common;
    }

    // Get quest rarity icon
    getRarityIcon(rarity) {
        const icons = {
            'common': '⚗️',
            'rare': '🔬',
            'exotic': '⚡',
            'mythical': '🌟'
        };
        return icons[rarity] || icons.common;
    }

    // Save quest progress
    saveQuestProgress() {
        const questData = {
            activeQuests: Array.from(this.activeQuests),
            completedQuests: Array.from(this.completedQuests),
            questProgress: Array.from(this.questProgress.entries())
        };
        
        localStorage.setItem('chemiverse-quest-progress', JSON.stringify(questData));
    }

    // Load quest progress
    loadQuestProgress() {
        const savedData = localStorage.getItem('chemiverse-quest-progress');
        if (!savedData) return;
        
        try {
            const questData = JSON.parse(savedData);
            
            this.activeQuests = new Set(questData.activeQuests || []);
            this.completedQuests = new Set(questData.completedQuests || []);
            
            if (questData.questProgress) {
                this.questProgress = new Map(questData.questProgress);
            }
        } catch (error) {
            console.error('Failed to load quest progress:', error);
        }
    }

    // Reset all quest progress
    resetQuests() {
        this.activeQuests.clear();
        this.completedQuests.clear();
        
        // Reset all progress
        for (const [questId, progress] of this.questProgress) {
            progress.progress = 0;
            progress.completed = false;
        }
        
        this.saveQuestProgress();
    }

    // Get quest statistics
    getQuestStats() {
        return {
            totalQuests: this.availableQuests.size,
            activeQuests: this.activeQuests.size,
            completedQuests: this.completedQuests.size,
            completionPercentage: Math.round((this.completedQuests.size / this.availableQuests.size) * 100)
        };
    }
}

// Initialize quest system when the script loads
window.questSystem = new QuestSystem();
