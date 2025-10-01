// Rarity System for Chemiverse - Add excitement to discoveries
class RaritySystem {
    constructor() {
        this.rarityTiers = {
            'common': {
                name: 'Common',
                color: '#4CAF50',
                icon: '⚗️',
                probability: 0.60,
                xpMultiplier: 1.0,
                description: 'Basic compounds and simple reactions'
            },
            'rare': {
                name: 'Rare',
                color: '#2196F3',
                icon: '🔬',
                probability: 0.25,
                xpMultiplier: 1.5,
                description: 'Complex molecules and industrial compounds'
            },
            'exotic': {
                name: 'Exotic',
                color: '#9C27B0',
                icon: '⚡',
                probability: 0.12,
                xpMultiplier: 2.5,
                description: 'Advanced materials and biological molecules'
            },
            'mythical': {
                name: 'Mythical',
                color: '#FF9800',
                icon: '🌟',
                probability: 0.03,
                xpMultiplier: 5.0,
                description: 'Legendary compounds and cosmic materials'
            }
        };

        this.compoundRarities = new Map();
        this.initializeCompoundRarities();
    }

    initializeCompoundRarities() {
        // Define rarity for specific compounds
        const rarityAssignments = {
            // Common compounds (60% of discoveries)
            'common': [
                'H2O', 'CO2', 'O2', 'N2', 'CH4', 'NH3', 'HCl', 'NaCl', 'CaCO3',
                'H2SO4', 'NaOH', 'KOH', 'MgO', 'Al2O3', 'SiO2', 'Fe2O3',
                'CuSO4', 'AgNO3', 'BaCl2', 'ZnO', 'PbO', 'SnO2', 'TiO2',
                'CaO', 'Na2CO3', 'K2CO3', 'MgCO3', 'FeCl3', 'CuCl2', 'ZnCl2'
            ],
            
            // Rare compounds (25% of discoveries)
            'rare': [
                'C6H12O6', 'C2H5OH', 'CH3COOH', 'C6H6', 'C8H18', 'C12H22O11',
                'CaCl2', 'MgSO4', 'K2SO4', 'Na2SO4', 'AlCl3', 'FeSO4',
                'C9H8O4', 'C21H21N7O7', 'C8H9NO2', 'C17H21NO4', 'C43H66N12O12S2',
                'Steel', 'Bronze', 'Brass', 'Stainless_Steel', 'Carbon_Fiber',
                'Kevlar', 'Nylon', 'Polyethylene', 'Polystyrene', 'PVC'
            ],
            
            // Exotic compounds (12% of discoveries)
            'exotic': [
                'C60', 'C70', 'Graphene', 'Diamond', 'CNT', 'YBa2Cu3O7',
                'La2CuO4', 'Bi2Sr2CaCu2O8', 'HgBa2Ca2Cu3O8', 'MgB2',
                'C6H8O6', 'C27H46O', 'C55H72O5N4Mg', 'C20H25N3O',
                'Penicillin', 'Insulin', 'Hemoglobin', 'Chlorophyll',
                'DNA', 'RNA', 'ATP', 'dATP', 'dGTP', 'dCTP', 'dTTP',
                'Collagen', 'Keratin', 'Elastin', 'Myosin', 'Actin'
            ],
            
            // Mythical compounds (3% of discoveries)
            'mythical': [
                'Antihydrogen', 'Positronium', 'Muonium', 'Exotic_Matter',
                'Strange_Matter', 'Quark_Gluon_Plasma', 'Bose_Einstein_Condensate',
                'Metallic_Hydrogen', 'Neutronium', 'Degenerate_Matter',
                'Dark_Matter_Analog', 'Higgs_Boson_Composite', 'Tachyonic_Matter',
                'Crystalline_Time', 'Quantum_Dot', 'Topological_Insulator',
                'Majorana_Fermion_Compound', 'Anyonic_Matter', 'Fractal_Molecule',
                'Programmable_Matter', 'Self_Assembling_Nanobot', 'Consciousness_Substrate'
            ]
        };

        // Assign rarities to compounds
        for (const [rarity, compounds] of Object.entries(rarityAssignments)) {
            compounds.forEach(compound => {
                this.compoundRarities.set(compound, rarity);
            });
        }

        // Assign rarities to elements based on their atomic number and properties
        this.initializeElementRarities();
    }

    initializeElementRarities() {
        const elementRarities = {
            // Common elements (first 20 + common metals)
            'common': [
                'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne',
                'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca',
                'Fe', 'Cu', 'Zn', 'Ag', 'Sn', 'Pb'
            ],
            
            // Rare elements (transition metals, halogens, noble gases)
            'rare': [
                'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Co', 'Ni', 'Ga', 'Ge', 'As',
                'Se', 'Br', 'Kr', 'Rb', 'Sr', 'Y', 'Zr', 'Nb', 'Mo', 'Tc',
                'Ru', 'Rh', 'Pd', 'Cd', 'In', 'Sb', 'Te', 'I', 'Xe', 'Cs',
                'Ba', 'Hf', 'Ta', 'W', 'Re', 'Os', 'Ir', 'Pt', 'Au', 'Hg',
                'Tl', 'Bi', 'Po', 'At', 'Rn'
            ],
            
            // Exotic elements (lanthanides, actinides, some synthetic)
            'exotic': [
                'La', 'Ce', 'Pr', 'Nd', 'Pm', 'Sm', 'Eu', 'Gd', 'Tb', 'Dy',
                'Ho', 'Er', 'Tm', 'Yb', 'Lu', 'Ac', 'Th', 'Pa', 'U', 'Np',
                'Pu', 'Am', 'Cm', 'Bk', 'Cf', 'Es', 'Fm', 'Md', 'No', 'Lr',
                'Rf', 'Db', 'Sg', 'Bh', 'Hs', 'Mt', 'Ds', 'Rg', 'Cn'
            ],
            
            // Mythical elements (super-heavy synthetic elements)
            'mythical': [
                'Nh', 'Fl', 'Mc', 'Lv', 'Ts', 'Og',
                // Theoretical future elements
                'Uue', 'Ubn', 'Ubu', 'Ubb', 'Ubt', 'Ubq', 'Ubp', 'Ubh'
            ]
        };

        // Assign element rarities
        for (const [rarity, elements] of Object.entries(elementRarities)) {
            elements.forEach(element => {
                this.compoundRarities.set(element, rarity);
            });
        }
    }

    // Get rarity of a compound or element
    getRarity(itemId) {
        // Check if we have a specific rarity assigned
        if (this.compoundRarities.has(itemId)) {
            return this.compoundRarities.get(itemId);
        }

        // Default rarity determination based on complexity
        return this.determineRarityByComplexity(itemId);
    }

    // Determine rarity based on molecular complexity
    determineRarityByComplexity(itemId) {
        const item = itemId;
        
        // Simple heuristics for rarity
        if (item.length <= 3) {
            return 'common'; // Simple molecules like H2O, CO2
        } else if (item.length <= 8) {
            return 'rare'; // Medium complexity like C6H12O6
        } else if (item.length <= 15) {
            return 'exotic'; // Complex molecules
        } else {
            return 'mythical'; // Very complex molecules
        }
    }

    // Get rarity information
    getRarityInfo(rarity) {
        return this.rarityTiers[rarity] || this.rarityTiers.common;
    }

    // Calculate discovery rarity based on conditions and lab
    calculateDiscoveryRarity(elementCounts, conditions, lab, isEasterEgg = false) {
        if (isEasterEgg) {
            return 'mythical'; // Easter eggs are always mythical
        }

        let rarityScore = 0;
        
        // Base rarity from number of elements
        const elementCount = Object.keys(elementCounts).length;
        rarityScore += elementCount * 10;
        
        // Rarity from total atoms
        const totalAtoms = Object.values(elementCounts).reduce((sum, count) => sum + count, 0);
        rarityScore += totalAtoms * 5;
        
        // Rarity from conditions
        if (conditions.includes('heat')) rarityScore += 15;
        if (conditions.includes('pressure')) rarityScore += 20;
        if (conditions.includes('catalyst')) rarityScore += 25;
        if (conditions.includes('extreme_heat')) rarityScore += 40;
        if (conditions.includes('extreme_pressure')) rarityScore += 50;
        
        // Lab-based rarity modifiers
        const labModifiers = {
            'basic': 0,
            'earth': 10,
            'industrial': 20,
            'biological': 30,
            'cosmic': 50
        };
        rarityScore += labModifiers[lab] || 0;
        
        // Convert score to rarity
        if (rarityScore >= 150) return 'mythical';
        if (rarityScore >= 80) return 'exotic';
        if (rarityScore >= 40) return 'rare';
        return 'common';
    }

    // Apply rarity effects to discovery
    applyRarityEffects(discovery, rarity) {
        const rarityInfo = this.getRarityInfo(rarity);
        
        // Apply XP multiplier
        if (discovery.xp) {
            discovery.xp = Math.floor(discovery.xp * rarityInfo.xpMultiplier);
        }
        
        // Add rarity information to discovery
        discovery.rarity = rarity;
        discovery.rarityInfo = rarityInfo;
        
        // Add visual effects based on rarity
        discovery.effects = this.getRarityEffects(rarity);
        
        return discovery;
    }

    // Get visual effects for rarity
    getRarityEffects(rarity) {
        const effects = {
            'common': {
                particles: '✨',
                color: '#4CAF50',
                glow: false,
                shake: false,
                sound: 'discovery_common'
            },
            'rare': {
                particles: '🌟',
                color: '#2196F3',
                glow: true,
                shake: false,
                sound: 'discovery_rare'
            },
            'exotic': {
                particles: '⚡💫',
                color: '#9C27B0',
                glow: true,
                shake: true,
                sound: 'discovery_exotic'
            },
            'mythical': {
                particles: '🌟✨⚡💫🔥',
                color: '#FF9800',
                glow: true,
                shake: true,
                sound: 'discovery_mythical',
                rainbow: true
            }
        };
        
        return effects[rarity] || effects.common;
    }

    // Get rarity distribution for statistics
    getRarityDistribution() {
        const distribution = {};
        
        for (const rarity of Object.keys(this.rarityTiers)) {
            distribution[rarity] = 0;
        }
        
        for (const rarity of this.compoundRarities.values()) {
            distribution[rarity] = (distribution[rarity] || 0) + 1;
        }
        
        return distribution;
    }

    // Get rarity tier list for UI
    getRarityTiers() {
        return Object.entries(this.rarityTiers).map(([key, tier]) => ({
            id: key,
            ...tier
        }));
    }

    // Check if item is of specific rarity
    isRarity(itemId, targetRarity) {
        return this.getRarity(itemId) === targetRarity;
    }

    // Get items by rarity
    getItemsByRarity(rarity) {
        const items = [];
        
        for (const [itemId, itemRarity] of this.compoundRarities) {
            if (itemRarity === rarity) {
                items.push(itemId);
            }
        }
        
        return items;
    }

    // Get rarity statistics for player
    getPlayerRarityStats() {
        if (!window.gameEngine) return {};
        
        const stats = {};
        const discoveredItems = Array.from(window.gameEngine.discoveredItems);
        
        // Initialize counters
        for (const rarity of Object.keys(this.rarityTiers)) {
            stats[rarity] = 0;
        }
        
        // Count discovered items by rarity
        discoveredItems.forEach(itemId => {
            const rarity = this.getRarity(itemId);
            stats[rarity] = (stats[rarity] || 0) + 1;
        });
        
        // Calculate percentages
        const total = discoveredItems.length;
        const percentages = {};
        
        for (const [rarity, count] of Object.entries(stats)) {
            percentages[rarity] = total > 0 ? Math.round((count / total) * 100) : 0;
        }
        
        return {
            counts: stats,
            percentages: percentages,
            total: total,
            mostRare: this.getMostRareDiscovered()
        };
    }

    // Get the rarest item the player has discovered
    getMostRareDiscovered() {
        if (!window.gameEngine) return null;
        
        const discoveredItems = Array.from(window.gameEngine.discoveredItems);
        const rarityOrder = ['mythical', 'exotic', 'rare', 'common'];
        
        for (const rarity of rarityOrder) {
            const rareItem = discoveredItems.find(itemId => this.getRarity(itemId) === rarity);
            if (rareItem) {
                return {
                    itemId: rareItem,
                    rarity: rarity,
                    rarityInfo: this.getRarityInfo(rarity)
                };
            }
        }
        
        return null;
    }

    // Generate rarity-based rewards
    generateRarityRewards(rarity, baseRewards = {}) {
        const rarityInfo = this.getRarityInfo(rarity);
        const rewards = { ...baseRewards };
        
        // Scale XP by rarity multiplier
        if (rewards.xp) {
            rewards.xp = Math.floor(rewards.xp * rarityInfo.xpMultiplier);
        }
        
        // Add bonus rewards for higher rarities
        switch (rarity) {
            case 'rare':
                rewards.bonusElements = Math.random() < 0.3 ? 1 : 0;
                break;
            case 'exotic':
                rewards.bonusElements = Math.random() < 0.5 ? 2 : 1;
                rewards.bonusXP = Math.floor(Math.random() * 100) + 50;
                break;
            case 'mythical':
                rewards.bonusElements = Math.random() < 0.8 ? 3 : 2;
                rewards.bonusXP = Math.floor(Math.random() * 500) + 200;
                rewards.specialReward = true;
                break;
        }
        
        return rewards;
    }
}

// Initialize rarity system
window.raritySystem = new RaritySystem();
