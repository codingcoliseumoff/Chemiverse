// UI Controller for Chemiverse
class UIController {
    constructor() {
        this.draggedElement = null;
        this.initializeEventListeners();
        this.updateUI();
    }

    initializeEventListeners() {
        // React button
        document.getElementById('react-btn').addEventListener('click', () => {
            this.performReaction();
        });

        // Chemidex button
        document.getElementById('chemidex-btn').addEventListener('click', () => {
            this.showChemidex();
        });

        // Close Chemidex
        document.getElementById('close-chemidex').addEventListener('click', () => {
            this.hideChemidex();
        });

        // Close modal on overlay click
        document.getElementById('chemidex-modal').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                this.hideChemidex();
            }
        });

        // Condition toggles
        document.querySelectorAll('.condition-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const condition = btn.dataset.condition;
                window.gameEngine.toggleCondition(condition);
                btn.classList.toggle('active');
            });
        });

        // Lab selector
        document.getElementById('lab-select').addEventListener('change', (e) => {
            this.switchLab(e.target.value);
        });

        // Add/Remove box button listeners
        document.getElementById('add-box-btn').addEventListener('click', () => {
            this.addReactionBox();
        });

        document.getElementById('remove-box-btn').addEventListener('click', () => {
            this.removeReactionBox();
        });

        // Clear all button
        document.getElementById('clear-all-btn').addEventListener('click', () => {
            window.gameEngine.clearReactionSlots();
            this.updateReactionSlots();
        });

        // Reaction slot event listeners
        this.setupReactionSlots();

        // Auto-save every 30 seconds
        setInterval(() => {
            window.gameEngine.saveGame();
        }, 30000);

        // Load saved game on startup
        if (window.gameEngine.loadGame()) {
            this.updateUI();
            this.showNotification('Game loaded successfully!', 'info');
        }
    }

    setupReactionSlots() {
        // This method will be called to refresh slot event listeners
        this.updateReactionSlots();
    }

    setupSlotEventListeners(slot, index) {
        // Drag over
        slot.addEventListener('dragover', (e) => {
            e.preventDefault();
            slot.classList.add('drag-over');
        });

        // Drag leave
        slot.addEventListener('dragleave', () => {
            slot.classList.remove('drag-over');
        });

        // Drop
        slot.addEventListener('drop', (e) => {
            e.preventDefault();
            slot.classList.remove('drag-over');
            
            if (this.draggedElement) {
                this.placeElementInSlot(index, this.draggedElement);
            }
        });

        // Click to clear
        slot.addEventListener('click', () => {
            this.clearSlot(index);
        });
    }

    createElementIcon(item) {
        const icon = document.createElement('div');
        icon.className = `element-icon ${item.color}`;
        icon.draggable = true;
        icon.dataset.itemId = item.id;
        
        // Display symbol or emoji
        icon.textContent = item.symbol || item.formula || item.name.charAt(0);
        
        // Add tooltip
        icon.title = `${item.name} ${item.formula ? '(' + item.formula + ')' : ''}`;

        // Drag events
        icon.addEventListener('dragstart', (e) => {
            this.draggedElement = item;
            icon.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'copy';
        });

        icon.addEventListener('dragend', () => {
            icon.classList.remove('dragging');
            this.draggedElement = null;
        });

        // Click animation
        icon.addEventListener('click', () => {
            icon.classList.add('bouncing');
            setTimeout(() => icon.classList.remove('bouncing'), 600);
        });

        return icon;
    }

    updateInventory() {
        const inventoryGrid = document.getElementById('inventory-grid');
        inventoryGrid.innerHTML = '';

        const inventory = window.gameEngine.getInventoryArray();
        inventory.forEach(item => {
            const icon = this.createElementIcon(item);
            
            // Add count badge if more than 1
            if (item.count > 1) {
                const badge = document.createElement('span');
                badge.className = 'count-badge';
                badge.textContent = item.count;
                icon.appendChild(badge);
            }

            inventoryGrid.appendChild(icon);
        });
    }

    addReactionBox() {
        if (window.gameEngine.addReactionSlot()) {
            this.updateReactionSlots();
            this.showNotification('Added new reaction box!');
        } else {
            this.showNotification('Maximum number of reaction boxes reached!', 'error');
        }
    }

    removeReactionBox() {
        if (window.gameEngine.removeReactionSlot()) {
            this.updateReactionSlots();
            this.showNotification('Removed reaction box!');
        } else {
            this.showNotification('Cannot remove box - minimum 2 boxes required!', 'error');
        }
    }

    placeElementInSlot(slotIndex, item) {
        if (window.gameEngine.placeInSlot(slotIndex, item.id)) {
            this.updateReactionSlots();
        }
    }

    clearSlot(slotIndex) {
        window.gameEngine.removeFromSlot(slotIndex);
        this.updateReactionSlots();
    }

    updateReactionSlots() {
        const container = document.getElementById('reactants-container');
        container.innerHTML = '';
        
        const slots = window.gameEngine.reactionSlots;
        
        slots.forEach((slot, index) => {
            const slotElement = document.createElement('div');
            slotElement.className = 'reaction-slot';
            slotElement.id = `slot-${index}`;
            
            const placeholder = document.createElement('span');
            placeholder.className = 'slot-placeholder';
            slotElement.appendChild(placeholder);
            
            this.updateSlotDisplay(slotElement, slot);
            this.setupSlotEventListeners(slotElement, index);
            
            container.appendChild(slotElement);
        });
        
        // Update react button state
        const reactBtn = document.getElementById('react-btn');
        reactBtn.disabled = !window.gameEngine.canPerformReaction();
        
        // Update add/remove button states
        const addBtn = document.getElementById('add-box-btn');
        const removeBtn = document.getElementById('remove-box-btn');
        
        addBtn.disabled = slots.length >= window.gameEngine.maxSlots;
        removeBtn.disabled = slots.length <= 2;
    }

    updateSlotDisplay(slotElement, item) {
        const placeholder = slotElement.querySelector('.slot-placeholder');
        
        if (item) {
            slotElement.classList.add('has-element');
            placeholder.textContent = item.symbol || item.formula || item.name;
            placeholder.style.color = 'white';
            placeholder.style.fontSize = '1.2rem';
            placeholder.style.fontWeight = 'bold';
        } else {
            slotElement.classList.remove('has-element');
            placeholder.textContent = 'Drop element here';
            placeholder.style.color = 'rgba(255, 255, 255, 0.5)';
            placeholder.style.fontSize = '0.8rem';
            placeholder.style.fontWeight = 'normal';
        }
    }

    performReaction() {
        const result = window.gameEngine.performReaction();
        
        if (result.success) {
            // Show success animation
            this.showReactionSuccess(result);
            
            // Update UI
            this.updateInventory();
            this.updateReactionSlots();
            this.updateLabSelector();
            
            // Show discoveries
            if (result.newDiscoveries.length > 0) {
                result.newDiscoveries.forEach(discovery => {
                    this.showDiscovery(discovery);
                });
            }
        } else {
            // Show failure message
            this.showNotification(result.message, 'error');
        }
    }

    showReactionSuccess(result) {
        const resultSlot = document.getElementById('result-slot');
        const placeholder = resultSlot.querySelector('.slot-placeholder');
        
        // Show result in result slot
        if (result.products.length > 0) {
            const product = result.products[0];
            resultSlot.classList.add('has-element');
            placeholder.textContent = product.symbol || product.formula || product.name;
            placeholder.style.color = 'white';
            placeholder.style.fontSize = '1.2rem';
            placeholder.style.fontWeight = 'bold';
            
            // Add glow animation
            resultSlot.classList.add('glowing');
            setTimeout(() => {
                resultSlot.classList.remove('glowing');
                // Clear result slot after animation
                setTimeout(() => {
                    resultSlot.classList.remove('has-element');
                    placeholder.textContent = 'Result';
                    placeholder.style.color = 'rgba(255, 255, 255, 0.5)';
                    placeholder.style.fontSize = '0.8rem';
                    placeholder.style.fontWeight = 'normal';
                }, 1000);
            }, 1000);
        }
    }

    showDiscovery(discovery) {
        const notification = document.getElementById('discovery-notification');
        const nameElement = document.getElementById('discovery-name');
        
        nameElement.textContent = `${discovery.name} (${discovery.formula || discovery.symbol})`;
        
        notification.classList.add('show');
        
        // Play discovery sound (if available)
        this.playSound('discovery');
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }

    showNotification(message, type = 'info') {
        // Create temporary notification
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#ff4757' : '#4ecdc4'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            z-index: 1001;
            transform: translateX(100%);
            transition: transform 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after delay
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    showChemidex() {
        const modal = document.getElementById('chemidex-modal');
        const grid = document.getElementById('chemidex-grid');
        
        // Clear existing content
        grid.innerHTML = '';
        
        // Get all items for Chemidex
        const allItems = window.gameEngine.getAllItemsForChemidex();
        
        allItems.forEach(item => {
            const entry = document.createElement('div');
            entry.className = `chemidex-entry ${!item.discovered ? 'locked' : ''}`;
            
            const icon = document.createElement('div');
            icon.className = `element-icon ${item.color}`;
            icon.textContent = item.discovered ? 
                (item.symbol || item.formula || item.name.charAt(0)) : 
                '?';
            
            const name = document.createElement('h3');
            name.textContent = item.discovered ? 
                `${item.name} ${item.formula ? '(' + item.formula + ')' : ''}` : 
                '???';
            
            const fact = document.createElement('p');
            fact.textContent = item.discovered ? item.funFact : 'Discover this item to learn more!';
            
            entry.appendChild(icon);
            entry.appendChild(name);
            entry.appendChild(fact);
            grid.appendChild(entry);
        });
        
        modal.classList.add('show');
    }

    hideChemidex() {
        document.getElementById('chemidex-modal').classList.remove('show');
    }

    switchLab(labId) {
        if (window.gameEngine.switchLab(labId)) {
            this.updateLabTheme(labId);
            this.showNotification(`Switched to ${window.gameEngine.getCurrentLabInfo().name}!`);
        } else {
            this.showNotification('Lab not unlocked yet!', 'error');
            // Reset selector to current lab
            document.getElementById('lab-select').value = window.gameEngine.currentLab;
        }
    }

    updateLabSelector() {
        const selector = document.getElementById('lab-select');
        const availableLabs = window.gameEngine.updateAvailableLabs();
        
        // Enable/disable options based on availability
        Array.from(selector.options).forEach(option => {
            option.disabled = !availableLabs.includes(option.value);
        });
    }

    updateLabTheme(labId) {
        const body = document.body;
        
        // Remove existing lab themes
        body.classList.remove('theme-basic', 'theme-earth', 'theme-industrial', 'theme-cosmic');
        
        // Add new theme
        body.classList.add(`theme-${labId}`);
    }

    playSound(soundType) {
        // Placeholder for sound effects
        // In a full implementation, you would load and play audio files
        console.log(`Playing sound: ${soundType}`);
    }

    updateUI() {
        this.updateInventory();
        this.updateReactionSlots();
        this.updateLabSelector();
        
        // Update lab theme
        this.updateLabTheme(window.gameEngine.currentLab);
        
        // Set lab selector value
        document.getElementById('lab-select').value = window.gameEngine.currentLab;
    }

    // Show game statistics
    showStats() {
        const stats = window.gameEngine.getGameStats();
        const message = `
            Discovered: ${stats.discoveredCount}/${stats.totalItems} items (${stats.completionPercentage}%)
            Current Lab: ${stats.currentLab}
            Inventory Size: ${stats.inventorySize} unique items
        `;
        this.showNotification(message, 'info');
    }
}

// Create global UI controller instance
window.uiController = new UIController();
