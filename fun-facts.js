// Fun Facts System - Science with Humor for Chemiverse
class FunFactsManager {
    constructor() {
        this.facts = new Map();
        this.categories = ['funny', 'amazing', 'weird', 'historical', 'practical'];
        this.initializeFacts();
    }

    initializeFacts() {
        // Hydrogen - The universe's favorite element
        this.facts.set('H', [
            {
                category: 'funny',
                text: "Hydrogen is like that friend who's everywhere but never commits to anything. It makes up 75% of the universe but can't decide if it wants to be a metal or not! 🤷‍♂️"
            },
            {
                category: 'amazing',
                text: "Every hydrogen atom in your body was forged in the heart of a dying star. You're literally made of ancient stardust! ✨"
            },
            {
                category: 'practical',
                text: "Hydrogen fuel cells could power our future, but right now they're about as common as unicorns. Maybe slightly more common. 🦄"
            }
        ]);

        // Oxygen - The breath of life
        this.facts.set('O', [
            {
                category: 'funny',
                text: "Oxygen is so popular, everyone's dying to get some! Literally. Without it, you'd be dead in about 3 minutes. Talk about high maintenance! 💨"
            },
            {
                category: 'weird',
                text: "Liquid oxygen is magnetic! You could literally pick it up with a magnet. Don't try this at home though - it's also explosive! 🧲💥"
            },
            {
                category: 'historical',
                text: "The Great Oxidation Event 2.4 billion years ago was Earth's first pollution crisis. Oxygen was toxic to most life back then! 🌍"
            }
        ]);

        // Carbon - The social butterfly
        this.facts.set('C', [
            {
                category: 'funny',
                text: "Carbon is the ultimate social butterfly - it bonds with everyone! It's like that person at parties who somehow knows everybody. 🦋"
            },
            {
                category: 'amazing',
                text: "Diamond and graphite are both pure carbon, but one costs a fortune and the other is in your pencil. Same element, different attitude! 💎✏️"
            },
            {
                category: 'practical',
                text: "You're about 18% carbon by weight. Congratulations, you're basically a very expensive diamond! 💍"
            }
        ]);

        // Nitrogen - The silent majority
        this.facts.set('N', [
            {
                category: 'funny',
                text: "Nitrogen makes up 78% of air but is completely useless to you unless bacteria help out. It's like having a gym membership you never use! 🏋️‍♂️"
            },
            {
                category: 'weird',
                text: "Liquid nitrogen is so cold (-196°C) that it makes rubber balls shatter like glass. It's basically winter's evil twin! ❄️"
            },
            {
                category: 'practical',
                text: "Without nitrogen-fixing bacteria, we'd all starve. These tiny heroes deserve more credit than most celebrities! 🦠"
            }
        ]);

        // Water - The universal solvent
        this.facts.set('H2O', [
            {
                category: 'funny',
                text: "Water is called the 'universal solvent' because it dissolves almost everything. Except your problems. Those require coffee! ☕"
            },
            {
                category: 'amazing',
                text: "Water expands when it freezes, which is why ice floats. If it didn't, fish would be popsicles every winter! 🐟🧊"
            },
            {
                category: 'weird',
                text: "Hot water can freeze faster than cold water under certain conditions. It's called the Mpemba effect, and scientists still argue about why! 🤔"
            }
        ]);

        // Sodium - The explosive social element
        this.facts.set('Na', [
            {
                category: 'funny',
                text: "Sodium explodes in water but is perfectly safe in your table salt. It's like a reformed bad boy who found religion! 💥➡️🧂"
            },
            {
                category: 'historical',
                text: "Roman soldiers were sometimes paid in salt (sodium chloride), which is where 'salary' comes from. Talk about being worth your salt! 💰"
            },
            {
                category: 'practical',
                text: "Your body needs sodium to function, but too much and you'll puff up like a balloon. Balance is key! ⚖️"
            }
        ]);

        // Chlorine - The pool party crasher
        this.facts.set('Cl', [
            {
                category: 'funny',
                text: "Chlorine gas is deadly, but chlorine in salt is delicious. Chemistry is basically cooking with extra steps and more explosions! 👨‍🍳💥"
            },
            {
                category: 'practical',
                text: "Chlorine in pools kills bacteria, but it also makes your hair green and your eyes red. Beauty has a price! 🏊‍♀️"
            },
            {
                category: 'weird',
                text: "Chlorine was used as a weapon in WWI, but now we voluntarily swim in it. Humans are weird. 🤷‍♂️"
            }
        ]);

        // Gold - The shiny obsession
        this.facts.set('Au', [
            {
                category: 'funny',
                text: "All the gold ever mined would fit in about 4 Olympic swimming pools. That's a lot of money for not much stuff! 🏊‍♂️💰"
            },
            {
                category: 'amazing',
                text: "Gold is so unreactive that gold jewelry from ancient Egypt still looks brand new. Talk about timeless fashion! ✨"
            },
            {
                category: 'weird',
                text: "You can eat gold! It's completely inert and will pass right through you. Expensive poop, anyone? 💩✨"
            }
        ]);

        // Iron - The rusty hero
        this.facts.set('Fe', [
            {
                category: 'funny',
                text: "Iron is in your blood, your buildings, and your breakfast cereal. It's basically the duct tape of the periodic table! 🩸🏗️🥣"
            },
            {
                category: 'amazing',
                text: "The iron in your blood was forged in a supernova explosion. You're carrying stellar debris in your veins! 🌟"
            },
            {
                category: 'practical',
                text: "Iron deficiency makes you tired, but too much iron is toxic. It's like Goldilocks, but with minerals! 🐻"
            }
        ]);

        // Helium - The party element
        this.facts.set('He', [
            {
                category: 'funny',
                text: "Helium makes your voice squeaky because it's less dense than air. It's like auto-tune for chipmunks! 🐿️"
            },
            {
                category: 'weird',
                text: "Helium is the only element that was discovered on the Sun before Earth. Talk about being out of this world! ☀️"
            },
            {
                category: 'practical',
                text: "We're running out of helium on Earth, so enjoy those squeaky voices while you can! 🎈"
            }
        ]);

        // Default facts for unknown compounds
        this.defaultFacts = [
            {
                category: 'funny',
                text: "This compound is so new, even Google doesn't know what to do with it! You're basically a chemistry pioneer! 🚀"
            },
            {
                category: 'amazing',
                text: "You just created something that might not exist anywhere else in the universe. That's pretty cool! 🌌"
            },
            {
                category: 'weird',
                text: "This molecule is having an identity crisis - it can't decide what it wants to be when it grows up! 🤔"
            },
            {
                category: 'practical',
                text: "Congratulations! You've made something that's probably completely useless but scientifically interesting! 🧪"
            }
        ];
    }

    // Get a random fun fact for a specific element or compound
    getFunFact(elementId, category = null) {
        let facts = this.facts.get(elementId) || this.defaultFacts;
        
        if (category) {
            facts = facts.filter(fact => fact.category === category);
            if (facts.length === 0) {
                facts = this.facts.get(elementId) || this.defaultFacts;
            }
        }
        
        const randomFact = facts[Math.floor(Math.random() * facts.length)];
        return randomFact;
    }

    // Get a fact based on reaction context
    getReactionFact(reactants, products, reactionType) {
        // Special facts for specific reactions
        if (reactants.includes('H') && reactants.includes('O')) {
            return {
                category: 'funny',
                text: "You just made water! 💧 Fun fact: Fish have been swimming in this stuff for millions of years without knowing the recipe!"
            };
        }
        
        if (reactants.includes('Na') && reactants.includes('Cl')) {
            return {
                category: 'funny',
                text: "You made salt! 🧂 Now you can season your chemistry experiments. Just kidding, please don't eat your lab work!"
            };
        }
        
        if (reactionType === 'explosion') {
            return {
                category: 'funny',
                text: "BOOM! 💥 That reaction was more explosive than a reality TV show! Chemistry: where things literally blow up in your face!"
            };
        }
        
        if (reactionType === 'failure') {
            return {
                category: 'funny',
                text: "Sometimes chemistry is like dating - not every combination works out! 💔 But hey, at least molecules don't ghost you!"
            };
        }
        
        // Default to a product fact if available
        if (products && products.length > 0) {
            return this.getFunFact(products[0].id);
        }
        
        // Fallback to general chemistry humor
        const generalFacts = [
            {
                category: 'funny',
                text: "Chemistry is like cooking, but with more explosions and fewer edible results! 👨‍🍳💥"
            },
            {
                category: 'funny',
                text: "Remember: if it's glowing, bubbling, or making weird sounds, you're probably doing chemistry right! 🧪✨"
            },
            {
                category: 'funny',
                text: "Chemistry: the only subject where 'What could go wrong?' is both a question and a challenge! 🤔💥"
            }
        ];
        
        return generalFacts[Math.floor(Math.random() * generalFacts.length)];
    }

    // Get achievement-related facts
    getAchievementFact(achievementId) {
        const achievementFacts = {
            'first_discovery': {
                category: 'funny',
                text: "Your first discovery! 🎉 It's like losing your chemistry virginity, but with more safety goggles!"
            },
            'ten_discoveries': {
                category: 'amazing',
                text: "10 discoveries! You're like a molecular detective, solving the mysteries of the universe one reaction at a time! 🕵️‍♂️"
            },
            'fifty_reactions': {
                category: 'funny',
                text: "50 reactions! You've mixed more things than a bartender at a chemistry convention! 🍸⚗️"
            },
            'streak_master': {
                category: 'amazing',
                text: "10-discovery streak! You're on fire! 🔥 (Metaphorically speaking - please don't actually catch fire in the lab!)"
            },
            'level_ten': {
                category: 'funny',
                text: "Level 10! You've officially graduated from 'accidentally blowing things up' to 'intentionally blowing things up'! 🎓💥"
            },
            'prestige_one': {
                category: 'amazing',
                text: "Prestige level! You've transcended normal chemistry and entered the realm of molecular wizardry! 🧙‍♂️✨"
            }
        };
        
        return achievementFacts[achievementId] || {
            category: 'funny',
            text: "Achievement unlocked! 🏆 You're basically the Einstein of mixing stuff together!"
        };
    }

    // Get level-up facts
    getLevelUpFact(level) {
        if (level <= 5) {
            return {
                category: 'funny',
                text: `Level ${level}! You're like a chemistry toddler - everything is new and exciting, and you might accidentally poison yourself! 👶🧪`
            };
        } else if (level <= 15) {
            return {
                category: 'funny',
                text: `Level ${level}! You're in your chemistry teenage years - rebellious reactions and explosive results! 🧑‍🎓💥`
            };
        } else if (level <= 30) {
            return {
                category: 'amazing',
                text: `Level ${level}! You're now a chemistry adult - responsible, knowledgeable, and only occasionally setting things on fire! 👨‍🔬🔥`
            };
        } else {
            return {
                category: 'amazing',
                text: `Level ${level}! You're basically a chemistry deity at this point. Molecules bow down to your superior knowledge! 🙇‍♂️⚛️`
            };
        }
    }

    // Add new facts dynamically
    addFact(elementId, fact) {
        if (!this.facts.has(elementId)) {
            this.facts.set(elementId, []);
        }
        this.facts.get(elementId).push(fact);
    }

    // Get all categories
    getCategories() {
        return [...this.categories];
    }

    // Get random fact from any element
    getRandomFact() {
        const allFacts = [];
        for (const facts of this.facts.values()) {
            allFacts.push(...facts);
        }
        allFacts.push(...this.defaultFacts);
        
        return allFacts[Math.floor(Math.random() * allFacts.length)];
    }
}

// Create global fun facts manager
window.funFactsManager = new FunFactsManager();
