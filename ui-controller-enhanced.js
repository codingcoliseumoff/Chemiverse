// Enhanced UI Controller for Chemiverse with Dynamic Slots
class UIController {
    constructor() {
        this.draggedElement = null;
        this.showingElementModal = false;
        this.initializeEventListeners();
        this.updateUI();
    }

    initializeEventListeners() {
        // React button
        document.getElementById('react-btn').addEventListener('click', () => {
            window.soundManager?.play('click');
            this.performReaction();
        });

        // Chemidex button
        document.getElementById('chemidex-btn').addEventListener('click', () => {
            window.soundManager?.play('click');
            this.showChemidex();
        });

        // Stats button
        document.getElementById('stats-btn').addEventListener('click', () => {
            window.soundManager?.play('click');
            this.showStats();
        });

        // Enter Code button
        document.getElementById('enter-code-btn').addEventListener('click', () => {
            window.soundManager?.play('click');
            this.showEnterCodeModal();
        });

        // Quests button
        document.getElementById('quests-btn').addEventListener('click', () => {
            window.soundManager?.play('click');
            this.showQuestsModal();
        });

        // Reset button
        document.getElementById('reset-btn').addEventListener('click', () => {
            window.soundManager?.play('click');
            this.showResetModal();
        });

        // Sound toggle button
        document.getElementById('sound-toggle-btn').addEventListener('click', () => {
            this.toggleSound();
        });

        // Theme toggle button
        document.getElementById('theme-toggle-btn').addEventListener('click', () => {
            window.soundManager?.play('click');
            this.toggleTheme();
        });

        // Close Chemidex
        document.getElementById('close-chemidex').addEventListener('click', () => {
            window.soundManager?.play('click');
            this.hideChemidex();
        });

        // Close modal on overlay click
        document.getElementById('chemidex-modal').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                this.hideChemidex();
            }
        });

        // Enter Code modal event listeners
        document.getElementById('close-enter-code').addEventListener('click', () => {
            window.soundManager?.play('click');
            this.hideEnterCodeModal();
        });

        document.getElementById('cancel-code-btn').addEventListener('click', () => {
            window.soundManager?.play('click');
            this.hideEnterCodeModal();
        });

        document.getElementById('redeem-code-btn').addEventListener('click', () => {
            window.soundManager?.play('click');
            this.redeemCode();
        });

        // Close enter code modal on overlay click
        document.getElementById('enter-code-modal').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                this.hideEnterCodeModal();
            }
        });

        // Enter key to redeem code
        document.getElementById('code-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.redeemCode();
            }
        });

        // Quests modal event listeners
        document.getElementById('close-quests').addEventListener('click', () => {
            window.soundManager?.play('click');
            this.hideQuestsModal();
        });

        document.getElementById('quests-modal').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                this.hideQuestsModal();
            }
        });

        // Quest tab switching
        document.querySelectorAll('.quest-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                this.switchQuestTab(tab.dataset.tab);
            });
        });

        // Reset modal event listeners
        document.getElementById('close-reset').addEventListener('click', () => {
            window.soundManager?.play('click');
            this.hideResetModal();
        });

        document.getElementById('reset-modal').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                this.hideResetModal();
            }
        });

        document.getElementById('confirm-reset-btn').addEventListener('click', () => {
            this.executeReset();
        });

        document.getElementById('cancel-reset-btn').addEventListener('click', () => {
            this.hideResetConfirmation();
        });

        // Add element button - shows element selector
        document.getElementById('add-slot-btn').addEventListener('click', () => {
            this.showElementSelector();
        });

        // Add box button - adds new reaction slot
        document.getElementById('add-box-btn').addEventListener('click', () => {
            this.addReactionBox();
        });

        // Remove box button - removes reaction slot
        document.getElementById('remove-box-btn').addEventListener('click', () => {
            this.removeReactionBox();
        });

        // Reset boxes button - resets to 2 boxes
        document.getElementById('reset-boxes-btn').addEventListener('click', () => {
            this.resetReactionBoxes();
        });

        // Clear all button
        document.getElementById('clear-all-btn').addEventListener('click', () => {
            this.clearAllSlots();
        });

        // Balance equation button
        document.getElementById('balance-btn').addEventListener('click', () => {
            this.balanceEquation();
        });

        // Condition toggles
        document.querySelectorAll('.condition-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const condition = btn.dataset.condition;
                if (window.gameEngine) {
                    window.gameEngine.toggleCondition(condition);
                    btn.classList.toggle('active');
                }
            });
        });


        // Auto-save every 30 seconds
        setInterval(() => {
            if (window.gameEngine) {
                window.gameEngine.saveGame();
            }
        }, 30000);

        // Load saved game on startup (with retry)
        this.loadGameWithRetry();
    }

    async loadGameWithRetry() {
        for (let attempts = 0; attempts < 10; attempts++) {
            if (window.gameEngine && window.gameEngine.loadGame()) {
                this.updateUI();
                this.showNotification('Game loaded successfully!', 'info');
                return;
            }
            await new Promise(resolve => setTimeout(resolve, 500));
        }
        console.log('No saved game found or failed to load');
    }

    createElementIcon(item, size = 'normal') {
        const icon = document.createElement('div');
        icon.className = `element-icon ${item.color} ${size === 'large' ? 'large' : ''}`;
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

        // Click to add to reaction
        icon.addEventListener('click', () => {
            this.addElementToReaction(item);
            icon.classList.add('bouncing');
            setTimeout(() => icon.classList.remove('bouncing'), 600);
        });

        // Enable touch events for mobile drag and drop
        if (window.touchHandler) {
            window.touchHandler.enableTouchForElement(icon);
        }

        return icon;
    }

    createDynamicReactionSlot(slotId, slot) {
        const slotElement = document.createElement('div');
        slotElement.className = 'dynamic-reaction-slot';
        slotElement.dataset.slotId = slotId;

        // Remove button
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-slot-btn';
        removeBtn.innerHTML = '×';
        removeBtn.addEventListener('click', () => {
            this.removeReactionSlot(slotId);
        });

        // Element display
        const elementDisplay = document.createElement('div');
        elementDisplay.className = 'element-display';

        // Quantity controls
        const quantityControls = document.createElement('div');
        quantityControls.className = 'quantity-controls';

        const decreaseBtn = document.createElement('button');
        decreaseBtn.className = 'quantity-btn';
        decreaseBtn.innerHTML = '−';
        decreaseBtn.addEventListener('click', () => {
            this.updateSlotQuantity(slotId, Math.max(1, slot.quantity - 1));
        });

        const quantityDisplay = document.createElement('div');
        quantityDisplay.className = 'quantity-display';

        const increaseBtn = document.createElement('button');
        increaseBtn.className = 'quantity-btn';
        increaseBtn.innerHTML = '+';
        increaseBtn.addEventListener('click', () => {
            this.updateSlotQuantity(slotId, slot.quantity + 1);
        });

        quantityControls.appendChild(decreaseBtn);
        quantityControls.appendChild(quantityDisplay);
        quantityControls.appendChild(increaseBtn);

        // Drop functionality
        slotElement.addEventListener('dragover', (e) => {
            e.preventDefault();
            slotElement.classList.add('drag-over');
        });

        slotElement.addEventListener('dragleave', () => {
            slotElement.classList.remove('drag-over');
        });

        slotElement.addEventListener('drop', (e) => {
            e.preventDefault();
            slotElement.classList.remove('drag-over');
            
            if (this.draggedElement) {
                this.updateSlotElement(slotId, this.draggedElement.id);
            }
        });

        // Click to change element
        slotElement.addEventListener('click', () => {
            if (!slot.elementId) {
                this.showElementSelector(slotId);
            }
        });

        slotElement.appendChild(removeBtn);
        slotElement.appendChild(elementDisplay);
        slotElement.appendChild(quantityControls);

        this.updateSlotDisplay(slotElement, slot);

        return slotElement;
    }

    updateSlotDisplay(slotElement, slot) {
        const elementDisplay = slotElement.querySelector('.element-display');
        const quantityDisplay = slotElement.querySelector('.quantity-display');

        if (slot.elementId && slot.element) {
            elementDisplay.textContent = slot.element.symbol || slot.element.formula || slot.element.name.charAt(0);
            elementDisplay.style.color = 'white';
            quantityDisplay.textContent = slot.quantity;
            slotElement.classList.add('has-element');
            slotElement.style.background = `linear-gradient(45deg, ${this.getElementColor(slot.element)})`;
        } else {
            elementDisplay.textContent = '+';
            elementDisplay.style.color = 'rgba(255, 255, 255, 0.5)';
            quantityDisplay.textContent = '1';
            slotElement.classList.remove('has-element');
            slotElement.style.background = 'rgba(255, 255, 255, 0.05)';
        }
    }

    updateInventory() {
        if (!window.gameEngine) return;
        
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
        
        // Refresh touch handlers for new inventory elements
        if (window.touchHandler) {
            setTimeout(() => window.touchHandler.updateTouchEvents(), 100);
        }
    }

    updateReactionSlots() {
        if (!window.gameEngine) return;
        
        const container = document.getElementById('reactants-container');
        container.innerHTML = '';

        // Add existing slots
        for (const [slotId, slot] of window.gameEngine.reactionSlots) {
            const slotElement = this.createDynamicReactionSlot(slotId, slot);
            container.appendChild(slotElement);
            
            // Add operator between slots (except for the last one)
            const slots = Array.from(window.gameEngine.reactionSlots.keys());
            if (slotId !== slots[slots.length - 1]) {
                const operator = document.createElement('div');
                operator.className = 'reaction-operator';
                operator.textContent = '+';
                container.appendChild(operator);
            }
        }

        // Update react button state
        const reactBtn = document.getElementById('react-btn');
        if (reactBtn) {
            reactBtn.disabled = !window.gameEngine.canPerformReaction();
        }

        // Update add/remove box button states
        const addBtn = document.getElementById('add-box-btn');
        const removeBtn = document.getElementById('remove-box-btn');
        
        if (addBtn) {
            addBtn.disabled = window.gameEngine.reactionSlots.size >= 6;
        }
        if (removeBtn) {
            removeBtn.disabled = window.gameEngine.reactionSlots.size <= 2;
        }

        // Trigger auto-resize for reaction slot elements
        document.dispatchEvent(new CustomEvent('reactionSlotsUpdated'));
        
        // Refresh touch handlers for new elements
        if (window.touchHandler) {
            window.touchHandler.refreshDropZones();
        }
    }

    addElementToReaction(element, keepModalOpen = false) {
        const slotId = window.gameEngine.addReactionSlot(element.id, 1);
        this.updateReactionSlots();
        if (!keepModalOpen) {
            this.hideElementSelector();
        }
    }

    updateSlotElement(slotId, elementId) {
        window.gameEngine.updateSlotElement(slotId, elementId);
        this.updateReactionSlots();
    }

    updateSlotQuantity(slotId, quantity) {
        window.gameEngine.updateSlotQuantity(slotId, quantity);
        this.updateReactionSlots();
    }

    removeReactionSlot(slotId) {
        window.gameEngine.removeReactionSlot(slotId);
        this.updateReactionSlots();
    }

    clearAllSlots() {
        window.gameEngine.clearReactionSlots();
        this.updateReactionSlots();
    }

    addReactionBox() {
        console.log('Adding reaction box...');
        if (window.gameEngine.addReactionBox()) {
            this.updateReactionSlots();
            this.showNotification('Added new reaction box!');
            console.log('Reaction box added successfully');
        } else {
            this.showNotification('Maximum number of reaction boxes reached!', 'error');
            console.log('Cannot add reaction box - maximum reached');
        }
    }

    removeReactionBox() {
        console.log('Removing reaction box...');
        if (window.gameEngine.removeReactionBox()) {
            this.updateReactionSlots();
            this.showNotification('Removed reaction box!');
            console.log('Reaction box removed successfully');
        } else {
            this.showNotification('Cannot remove box - minimum 2 boxes required!', 'error');
            console.log('Cannot remove reaction box - minimum reached');
        }
    }

    resetReactionBoxes() {
        console.log('Resetting reaction boxes...');
        window.gameEngine.resetReactionBoxes();
        this.updateReactionSlots();
        this.showNotification('Reset to 2 reaction boxes!');
        console.log('Reaction boxes reset to 2');
    }

    showElementSelector(targetSlotId = null) {
        if (this.showingElementModal) return;
        
        this.showingElementModal = true;
        
        // Create modal
        const modal = document.createElement('div');
        modal.className = 'add-element-modal';
        modal.id = 'element-selector-modal';

        const content = document.createElement('div');
        content.className = 'add-element-content';

        // Header
        const header = document.createElement('div');
        header.className = 'modal-header';
        header.innerHTML = `
            <h2>🧪 Select Element</h2>
            <button class="close-btn" id="close-element-selector">&times;</button>
        `;

        // Search input
        const searchInput = document.createElement('input');
        searchInput.type = 'text';
        searchInput.className = 'element-search';
        searchInput.placeholder = 'Search elements...';

        // Periodic table button
        const periodicBtn = document.createElement('button');
        periodicBtn.className = 'periodic-table-btn';
        periodicBtn.textContent = '🔬 Show All Elements';

        // Element grid
        const elementGrid = document.createElement('div');
        elementGrid.className = 'element-grid';
        elementGrid.id = 'element-grid';

        content.appendChild(header);
        content.appendChild(searchInput);
        content.appendChild(periodicBtn);
        content.appendChild(elementGrid);
        modal.appendChild(content);
        document.body.appendChild(modal);

        // Event listeners
        document.getElementById('close-element-selector').addEventListener('click', () => {
            this.hideElementSelector();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.hideElementSelector();
            }
        });

        searchInput.addEventListener('input', (e) => {
            this.filterElements(e.target.value);
        });

        periodicBtn.addEventListener('click', () => {
            this.showAllElements();
        });

        // Show modal
        setTimeout(() => modal.classList.add('show'), 10);

        // Load initial elements
        this.loadAvailableElements();
    }

    hideElementSelector() {
        const modal = document.getElementById('element-selector-modal');
        if (modal) {
            modal.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(modal);
                this.showingElementModal = false;
            }, 300);
        }
    }

    loadAvailableElements() {
        const elementGrid = document.getElementById('element-grid');
        if (!elementGrid) return;

        elementGrid.innerHTML = '';
        
        const availableElements = window.gameEngine.getAvailableElements();
        
        availableElements.forEach(element => {
            const icon = this.createElementIcon(element, 'normal');
            elementGrid.appendChild(icon);
        });
    }

    filterElements(query) {
        const elementGrid = document.getElementById('element-grid');
        if (!elementGrid) return;

        elementGrid.innerHTML = '';
        
        const filteredElements = window.gameEngine.searchElements(query);
        
        filteredElements.forEach(element => {
            const icon = this.createElementIcon(element, 'normal');
            elementGrid.appendChild(icon);
        });
    }

    showAllElements() {
        const elementGrid = document.getElementById('element-grid');
        if (!elementGrid) return;

        // Clear current grid and switch to periodic table layout
        elementGrid.innerHTML = '';
        elementGrid.className = 'periodic-table-grid';

        // Create periodic table header
        const header = document.createElement('div');
        header.className = 'periodic-table-header';
        header.innerHTML = `
            <div class="header-left">
                <h3>🔬 Complete Periodic Table</h3>
                <div class="periodic-controls">
                    <input type="text" id="periodic-search" placeholder="Search elements..." class="periodic-search">
                    <select id="category-filter" class="category-filter">
                        <option value="">All Categories</option>
                        <option value="nonmetal">Nonmetals</option>
                        <option value="noble-gas">Noble Gases</option>
                        <option value="alkali-metal">Alkali Metals</option>
                        <option value="alkaline-earth">Alkaline Earth</option>
                        <option value="metalloid">Metalloids</option>
                        <option value="halogen">Halogens</option>
                        <option value="transition-metal">Transition Metals</option>
                        <option value="post-transition">Post-transition</option>
                        <option value="lanthanide">Lanthanides</option>
                        <option value="actinide">Actinides</option>
                    </select>
                </div>
            </div>
            <button class="back-to-list-btn" id="back-to-list">← Back to List</button>
        `;
        elementGrid.appendChild(header);

        // Get all elements from API
        const allElements = window.chemicalAPI.getAllElements();
        
        // Create periodic table structure
        const periodicTable = this.createPeriodicTableStructure(allElements);
        elementGrid.appendChild(periodicTable);

        // Add legend
        const legend = this.createPeriodicTableLegend();
        elementGrid.appendChild(legend);

        // Add element info panel
        const infoPanel = this.createElementInfoPanel();
        elementGrid.appendChild(infoPanel);

        // Add back to list functionality
        document.getElementById('back-to-list').addEventListener('click', () => {
            elementGrid.className = 'element-grid';
            this.loadAvailableElements();
        });

        // Add search functionality
        document.getElementById('periodic-search').addEventListener('input', (e) => {
            this.filterPeriodicTable(e.target.value, document.getElementById('category-filter').value);
        });

        // Add category filter functionality
        document.getElementById('category-filter').addEventListener('change', (e) => {
            this.filterPeriodicTable(document.getElementById('periodic-search').value, e.target.value);
        });
    }

    createPeriodicTableStructure(elements) {
        const table = document.createElement('div');
        table.className = 'periodic-table';

        // Define periodic table positions (period, group)
        const elementPositions = this.getElementPositions();
        
        // Create 7 periods (rows)
        for (let period = 1; period <= 7; period++) {
            const row = document.createElement('div');
            row.className = 'periodic-row';
            row.dataset.period = period;

            // Create 18 groups (columns) for each period
            for (let group = 1; group <= 18; group++) {
                const cell = document.createElement('div');
                cell.className = 'periodic-cell';
                cell.dataset.period = period;
                cell.dataset.group = group;

                // Find element for this position
                const element = elements.find(el => {
                    const pos = elementPositions[el.symbol];
                    return pos && pos.period === period && pos.group === group;
                });

                if (element) {
                    const elementIcon = this.createPeriodicElement(element);
                    cell.appendChild(elementIcon);
                } else {
                    cell.classList.add('empty-cell');
                }

                row.appendChild(cell);
            }

            table.appendChild(row);
        }

        // Add lanthanides and actinides separately
        const lanthanides = this.createSeparateRow(elements, 'lanthanide', 'Lanthanides');
        const actinides = this.createSeparateRow(elements, 'actinide', 'Actinides');
        
        table.appendChild(lanthanides);
        table.appendChild(actinides);

        return table;
    }

    createPeriodicElement(element) {
        const elementDiv = document.createElement('div');
        
        // Check if element is already discovered
        const isDiscovered = window.gameEngine && window.gameEngine.discoveredItems.has(element.id);
        const inventoryCount = window.gameEngine && window.gameEngine.inventory.has(element.id) ? 
            window.gameEngine.inventory.get(element.id).count : 0;
        
        elementDiv.className = `periodic-element ${element.category} ${isDiscovered ? 'discovered' : ''}`;
        elementDiv.dataset.elementId = element.id;
        
        let tooltip = `${element.name} (${element.symbol})\nAtomic Number: ${element.atomicNumber}\nMass: ${element.mass}`;
        if (isDiscovered) {
            tooltip += `\n✅ Discovered (${inventoryCount} in inventory)`;
        } else {
            tooltip += `\n❓ Click to discover`;
        }
        elementDiv.title = tooltip;

        elementDiv.innerHTML = `
            <div class="atomic-number">${element.atomicNumber}</div>
            <div class="element-symbol">${element.symbol}</div>
            <div class="element-name">${element.name}</div>
            <div class="atomic-mass">${element.mass}</div>
            ${isDiscovered ? '<div class="discovered-badge">✓</div>' : ''}
            ${inventoryCount > 1 ? `<div class="count-badge">${inventoryCount}</div>` : ''}
        `;

        // Add click handler to select element
        elementDiv.addEventListener('click', () => {
            this.selectElementFromPeriodic(element);
        });

        // Add hover handlers for info panel
        elementDiv.addEventListener('mouseenter', () => {
            this.showElementInfo(element);
        });

        elementDiv.addEventListener('mouseleave', () => {
            this.hideElementInfo();
        });

        return elementDiv;
    }

    createSeparateRow(elements, category, title) {
        const container = document.createElement('div');
        container.className = 'separate-row-container';

        const titleDiv = document.createElement('div');
        titleDiv.className = 'separate-row-title';
        titleDiv.textContent = title;
        container.appendChild(titleDiv);

        const row = document.createElement('div');
        row.className = 'separate-row';

        const categoryElements = elements.filter(el => el.category === category);
        categoryElements.sort((a, b) => a.atomicNumber - b.atomicNumber);

        categoryElements.forEach(element => {
            const elementIcon = this.createPeriodicElement(element);
            row.appendChild(elementIcon);
        });

        container.appendChild(row);
        return container;
    }

    selectElementFromPeriodic(element) {
        // Discover and unlock the element
        this.discoverElement(element);
        
        // Add element to reaction but keep modal open for multiple selections
        this.addElementToReaction(element, true);
        
        // Show selection feedback
        const elementDiv = document.querySelector(`[data-element-id="${element.id}"]`);
        if (elementDiv) {
            elementDiv.classList.add('selected');
            setTimeout(() => {
                elementDiv.classList.remove('selected');
            }, 300);
        }
        
        // Show discovery notification
        this.showNotification(`${element.name} (${element.symbol}) discovered and added to inventory!`, 'success');
    }

    discoverElement(element) {
        // Add to game engine's discovered items and inventory
        if (window.gameEngine) {
            // Add to discovered items (Chemidex)
            window.gameEngine.discoveredItems.add(element.id);
            
            // Add to inventory with count
            window.gameEngine.addToInventory(element.id, element);
            
            // Unlock in chemical database
            if (window.chemicalDB) {
                window.chemicalDB.unlockElement(element.symbol);
            }
            
            // Update UI to reflect changes
            this.updateInventory();
            this.updateChemidex();
        }
    }

    getElementPositions() {
        // Define standard periodic table positions
        return {
            // Period 1
            'H': {period: 1, group: 1}, 'He': {period: 1, group: 18},
            
            // Period 2
            'Li': {period: 2, group: 1}, 'Be': {period: 2, group: 2},
            'B': {period: 2, group: 13}, 'C': {period: 2, group: 14}, 'N': {period: 2, group: 15}, 'O': {period: 2, group: 16}, 'F': {period: 2, group: 17}, 'Ne': {period: 2, group: 18},
            
            // Period 3
            'Na': {period: 3, group: 1}, 'Mg': {period: 3, group: 2},
            'Al': {period: 3, group: 13}, 'Si': {period: 3, group: 14}, 'P': {period: 3, group: 15}, 'S': {period: 3, group: 16}, 'Cl': {period: 3, group: 17}, 'Ar': {period: 3, group: 18},
            
            // Period 4
            'K': {period: 4, group: 1}, 'Ca': {period: 4, group: 2},
            'Sc': {period: 4, group: 3}, 'Ti': {period: 4, group: 4}, 'V': {period: 4, group: 5}, 'Cr': {period: 4, group: 6}, 'Mn': {period: 4, group: 7}, 'Fe': {period: 4, group: 8}, 'Co': {period: 4, group: 9}, 'Ni': {period: 4, group: 10}, 'Cu': {period: 4, group: 11}, 'Zn': {period: 4, group: 12},
            'Ga': {period: 4, group: 13}, 'Ge': {period: 4, group: 14}, 'As': {period: 4, group: 15}, 'Se': {period: 4, group: 16}, 'Br': {period: 4, group: 17}, 'Kr': {period: 4, group: 18},
            
            // Period 5
            'Rb': {period: 5, group: 1}, 'Sr': {period: 5, group: 2},
            'Y': {period: 5, group: 3}, 'Zr': {period: 5, group: 4}, 'Nb': {period: 5, group: 5}, 'Mo': {period: 5, group: 6}, 'Tc': {period: 5, group: 7}, 'Ru': {period: 5, group: 8}, 'Rh': {period: 5, group: 9}, 'Pd': {period: 5, group: 10}, 'Ag': {period: 5, group: 11}, 'Cd': {period: 5, group: 12},
            'In': {period: 5, group: 13}, 'Sn': {period: 5, group: 14}, 'Sb': {period: 5, group: 15}, 'Te': {period: 5, group: 16}, 'I': {period: 5, group: 17}, 'Xe': {period: 5, group: 18},
            
            // Period 6
            'Cs': {period: 6, group: 1}, 'Ba': {period: 6, group: 2},
            'Hf': {period: 6, group: 4}, 'Ta': {period: 6, group: 5}, 'W': {period: 6, group: 6}, 'Re': {period: 6, group: 7}, 'Os': {period: 6, group: 8}, 'Ir': {period: 6, group: 9}, 'Pt': {period: 6, group: 10}, 'Au': {period: 6, group: 11}, 'Hg': {period: 6, group: 12},
            'Tl': {period: 6, group: 13}, 'Pb': {period: 6, group: 14}, 'Bi': {period: 6, group: 15}, 'Po': {period: 6, group: 16}, 'At': {period: 6, group: 17}, 'Rn': {period: 6, group: 18},
            
            // Period 7
            'Fr': {period: 7, group: 1}, 'Ra': {period: 7, group: 2},
            'Rf': {period: 7, group: 4}, 'Db': {period: 7, group: 5}, 'Sg': {period: 7, group: 6}, 'Bh': {period: 7, group: 7}, 'Hs': {period: 7, group: 8}, 'Mt': {period: 7, group: 9}, 'Ds': {period: 7, group: 10}, 'Rg': {period: 7, group: 11}, 'Cn': {period: 7, group: 12},
            'Nh': {period: 7, group: 13}, 'Fl': {period: 7, group: 14}, 'Mc': {period: 7, group: 15}, 'Lv': {period: 7, group: 16}, 'Ts': {period: 7, group: 17}, 'Og': {period: 7, group: 18}
            
            // Lanthanides and Actinides are handled separately
        };
    }

    createPeriodicTableLegend() {
        const legend = document.createElement('div');
        legend.className = 'periodic-legend';

        const title = document.createElement('h4');
        title.textContent = 'Element Categories';
        title.className = 'legend-title';
        legend.appendChild(title);

        const categories = [
            { name: 'Nonmetals', class: 'nonmetal' },
            { name: 'Noble Gases', class: 'noble-gas' },
            { name: 'Alkali Metals', class: 'alkali-metal' },
            { name: 'Alkaline Earth', class: 'alkaline-earth' },
            { name: 'Metalloids', class: 'metalloid' },
            { name: 'Halogens', class: 'halogen' },
            { name: 'Transition Metals', class: 'transition-metal' },
            { name: 'Post-transition', class: 'post-transition' },
            { name: 'Lanthanides', class: 'lanthanide' },
            { name: 'Actinides', class: 'actinide' }
        ];

        const legendGrid = document.createElement('div');
        legendGrid.className = 'legend-grid';

        categories.forEach(category => {
            const item = document.createElement('div');
            item.className = 'legend-item';

            const colorBox = document.createElement('div');
            colorBox.className = `legend-color ${category.class}`;

            const label = document.createElement('span');
            label.textContent = category.name;

            item.appendChild(colorBox);
            item.appendChild(label);
            legendGrid.appendChild(item);
        });

        legend.appendChild(legendGrid);
        return legend;
    }

    filterPeriodicTable(searchTerm, category) {
        const periodicElements = document.querySelectorAll('.periodic-element');
        const searchLower = searchTerm.toLowerCase();

        periodicElements.forEach(elementDiv => {
            const elementId = elementDiv.dataset.elementId;
            const allElements = window.chemicalAPI.getAllElements();
            const element = allElements.find(el => el.id === elementId);
            
            if (!element) return;

            let matchesSearch = true;
            let matchesCategory = true;

            // Check search term match
            if (searchTerm) {
                matchesSearch = 
                    element.name.toLowerCase().includes(searchLower) ||
                    element.symbol.toLowerCase().includes(searchLower) ||
                    element.atomicNumber.toString().includes(searchTerm);
            }

            // Check category match
            if (category) {
                matchesCategory = element.category === category;
            }

            // Show/hide element based on filters
            if (matchesSearch && matchesCategory) {
                elementDiv.style.display = 'flex';
                elementDiv.style.opacity = '1';
            } else {
                elementDiv.style.display = 'none';
                elementDiv.style.opacity = '0.3';
            }
        });

        // Also filter separate rows (lanthanides/actinides)
        const separateRows = document.querySelectorAll('.separate-row-container');
        separateRows.forEach(container => {
            const elements = container.querySelectorAll('.periodic-element');
            let hasVisibleElements = false;

            elements.forEach(elementDiv => {
                if (elementDiv.style.display !== 'none') {
                    hasVisibleElements = true;
                }
            });

            // Hide the entire row if no elements match
            container.style.display = hasVisibleElements ? 'block' : 'none';
        });
    }

    async performReaction() {
        const reactBtn = document.getElementById('react-btn');
        const originalText = reactBtn.textContent;
        
        // Show loading state
        reactBtn.innerHTML = '<div class="loading-spinner"></div> Reacting...';
        reactBtn.disabled = true;

        try {
            const result = await window.gameEngine.performReaction();
            
            if (result.success) {
                // Show success animation
                this.showReactionSuccess(result);
                
                // Update UI
                this.updateInventory();
                this.updateReactionSlots();
                        
                // Check for element unlocks
                const newUnlocks = window.gameEngine.checkElementUnlocks();
                if (newUnlocks.length > 0) {
                    this.showNotification(`New elements unlocked: ${newUnlocks.join(', ')}!`, 'info');
                }
                
                // Show discoveries
                if (result.newDiscoveries.length > 0) {
                    result.newDiscoveries.forEach(discovery => {
                        this.showDiscovery(discovery);
                    });
                }
                
                this.showNotification(result.message, 'success');
            } else {
                // Show failure message
                this.showNotification(result.message, 'error');
            }
        } catch (error) {
            console.error('Reaction error:', error);
            this.showNotification('An error occurred during the reaction.', 'error');
        } finally {
            // Reset button
            setTimeout(() => {
                reactBtn.textContent = originalText;
                reactBtn.disabled = !window.gameEngine.canPerformReaction();
            }, 1000);
        }
    }

    showReactionSuccess(result) {
        const resultSlot = document.getElementById('result-slot');
        const placeholder = resultSlot.querySelector('.slot-placeholder');
        
        // Show result in result slot
        if (result.products.length > 0) {
            const product = result.products[0];
            resultSlot.classList.add('has-element');
            placeholder.textContent = product.formula || product.symbol || product.name;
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
                    placeholder.textContent = 'Products will appear here';
                    placeholder.style.color = 'rgba(255, 255, 255, 0.5)';
                    placeholder.style.fontSize = '0.8rem';
                    placeholder.style.fontWeight = 'normal';
                }, 2000);
            }, 1500);
        }
    }

    balanceEquation() {
        const result = window.gameEngine.balanceEquation();
        
        if (result.balanced) {
            result.suggestions.forEach(suggestion => {
                this.showNotification(suggestion, 'info');
            });
        } else {
            this.showNotification(result.message, 'warning');
        }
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

        // Trigger auto-resize for new elements
        document.dispatchEvent(new CustomEvent('inventoryUpdated'));
        
        // Refresh touch handlers for new inventory elements
        if (window.touchHandler) {
            setTimeout(() => window.touchHandler.updateTouchEvents(), 100);
        }
    }

    showDiscovery(discovery) {
        // Use enhanced rarity-based discovery notification if rarity system is available
        if (window.raritySystem) {
            this.showDiscoveryWithRarity(discovery);
        } else {
            // Fallback to basic discovery notification
            const notification = document.getElementById('discovery-notification');
            const nameElement = document.getElementById('discovery-name');
            
            nameElement.textContent = `${discovery.name} (${discovery.formula || discovery.symbol})`;
            
            notification.classList.add('show');
            
            // Play discovery sound (if available)
            this.playSound('discovery');
            
            setTimeout(() => {
                notification.classList.remove('show');
            }, 4000);
        }
    }

    showNotification(message, type = 'info', customDuration = null) {
        // Create temporary notification
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = message.replace(/\n/g, '<br>');
        
        const colors = {
            'error': '#ff4757',
            'success': '#2ed573',
            'warning': '#ffa502',
            'info': '#4ecdc4',
            'level-up': '#ffd700',
            'fun-fact': '#9b59b6'
        };
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${colors[type] || colors.info};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            z-index: 1001;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            max-width: 350px;
            line-height: 1.4;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
            font-weight: 500;
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after delay - extended durations
        const delay = customDuration || (
            type === 'error' ? 6000 :
            type === 'level-up' ? 8000 :
            type === 'fun-fact' ? 7000 :
            type === 'success' ? 5000 :
            4000
        );
        
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, delay);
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

    updateChemidex() {
        // If Chemidex is currently open, refresh its content
        const modal = document.getElementById('chemidex-modal');
        if (modal && modal.classList.contains('show')) {
            this.showChemidex(); // Refresh the content
        }
    }




    playSound(soundType) {
        // Placeholder for sound effects
        console.log(`Playing sound: ${soundType}`);
    }

    updateUI() {
        if (!window.gameEngine) return;
        
        this.updateInventory();
        this.updateReactionSlots();
        this.updateLevelDisplay();
        
        
        // Load saved preferences
        this.loadPreferences();
    }

    // Load saved preferences
    loadPreferences() {
        // Load theme preference
        const savedTheme = localStorage.getItem('chemiverse-theme');
        if (savedTheme === 'light') {
            document.body.classList.add('light-mode');
            document.getElementById('theme-toggle-btn').textContent = '☀️ Light';
        }
        
        // Load sound preference
        const savedSound = localStorage.getItem('chemiverse-sound');
        if (savedSound === 'off' && window.soundManager) {
            window.soundManager.toggle();
            document.getElementById('sound-toggle-btn').textContent = '🔇 Muted';
        }
    }

    // Add missing method for creating element icons
    createElementIcon(item, size = 'normal') {
        const icon = document.createElement('div');
        icon.className = `element-icon ${item.color || 'element-default'} ${size === 'large' ? 'large' : ''}`;
        icon.draggable = true;
        icon.dataset.itemId = item.id;
        
        // Display symbol or emoji
        icon.textContent = item.symbol || item.formula || item.name.charAt(0);
        
        // Add drag event listeners
        icon.addEventListener('dragstart', (e) => {
            this.draggedElement = item;
            e.dataTransfer.setData('text/plain', item.id);
        });
        
        // Enable touch events for mobile drag and drop
        if (window.touchHandler) {
            window.touchHandler.enableTouchForElement(icon);
        }
        
        // Add click event for element selector
        icon.addEventListener('click', (e) => {
            if (this.showingElementModal) {
                this.addElementToReaction(item);
            }
        });
        
        return icon;
    }

    // Add missing method for creating dynamic reaction slots
    createDynamicReactionSlot(slotId, slot) {
        const slotElement = document.createElement('div');
        slotElement.className = 'reaction-slot dynamic-slot';
        slotElement.dataset.slotId = slotId;
        
        // Element display
        const elementDisplay = document.createElement('div');
        elementDisplay.className = 'slot-element';
        
        // Quantity controls
        const quantityControls = document.createElement('div');
        quantityControls.className = 'quantity-controls';
        
        const decreaseBtn = document.createElement('button');
        decreaseBtn.className = 'quantity-btn decrease';
        decreaseBtn.textContent = '−';
        
        const quantityDisplay = document.createElement('span');
        quantityDisplay.className = 'quantity-display';
        
        const increaseBtn = document.createElement('button');
        increaseBtn.className = 'quantity-btn increase';
        increaseBtn.textContent = '+';
        
        // Remove button
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-slot-btn';
        removeBtn.innerHTML = '×';
        
        // Event listeners
        decreaseBtn.addEventListener('click', () => {
            if (slot.quantity > 1) {
                this.updateSlotQuantity(slotId, slot.quantity - 1);
            }
        });
        
        increaseBtn.addEventListener('click', () => {
            this.updateSlotQuantity(slotId, slot.quantity + 1);
        });
        
        removeBtn.addEventListener('click', () => {
            this.removeReactionSlot(slotId);
        });
        
        // Drop zone functionality
        slotElement.addEventListener('dragover', (e) => {
            e.preventDefault();
            slotElement.classList.add('drag-over');
        });
        
        slotElement.addEventListener('dragleave', () => {
            slotElement.classList.remove('drag-over');
        });
        
        slotElement.addEventListener('drop', (e) => {
            e.preventDefault();
            slotElement.classList.remove('drag-over');
            
            const elementId = e.dataTransfer.getData('text/plain');
            if (elementId) {
                this.updateSlotElement(slotId, elementId);
            }
        });
        
        // Click to select element
        elementDisplay.addEventListener('click', () => {
            this.showElementSelector(slotId);
        });
        
        // Assemble slot
        quantityControls.appendChild(decreaseBtn);
        quantityControls.appendChild(quantityDisplay);
        quantityControls.appendChild(increaseBtn);
        
        slotElement.appendChild(elementDisplay);
        slotElement.appendChild(quantityControls);
        slotElement.appendChild(removeBtn);
        
        // Update display based on slot content
        if (slot.elementId && slot.element) {
            elementDisplay.textContent = slot.element.symbol || slot.element.name.charAt(0);
            elementDisplay.style.color = 'white';
            quantityDisplay.textContent = slot.quantity;
            slotElement.classList.add('has-element');
            slotElement.style.background = `linear-gradient(45deg, ${this.getElementColor(slot.element)})`;
        } else {
            elementDisplay.textContent = '+';
            elementDisplay.style.color = 'rgba(255, 255, 255, 0.5)';
            quantityDisplay.textContent = '1';
            slotElement.classList.remove('has-element');
            slotElement.style.background = 'rgba(255, 255, 255, 0.05)';
        }
        
        return slotElement;
    }

    // Add missing method for getting element colors
    getElementColor(element) {
        const colorMap = {
            'H': '#ff6b6b',
            'He': '#4ecdc4',
            'C': '#45b7d1',
            'N': '#96ceb4',
            'O': '#feca57',
            'F': '#ff9ff3',
            'Ne': '#54a0ff'
        };
        return colorMap[element.symbol] || '#6c5ce7';
    }

    // Show game statistics
    showStats() {
        const stats = window.gameEngine.getGameStats();
        const message = `
            📊 Game Statistics
            
            🧪 Discovered: ${stats.discoveredCount} items
            🔬 Total Reactions: ${stats.totalReactions}
            📦 Inventory: ${stats.inventorySize} unique items
            🎯 Active Slots: ${stats.activeSlots}
            
            Keep experimenting to discover more!
        `;
        this.showNotification(message, 'info');
    }

    createElementInfoPanel() {
        const panel = document.createElement('div');
        panel.className = 'element-info-panel';
        panel.id = 'element-info-panel';
        panel.style.display = 'none';

        panel.innerHTML = `
            <div class="info-header">
                <div class="info-symbol" id="info-symbol">H</div>
                <div class="info-basic">
                    <h3 id="info-name">Hydrogen</h3>
                    <p id="info-category">Nonmetal</p>
                </div>
            </div>
            <div class="info-details">
                <div class="info-row">
                    <span class="info-label">Atomic Number:</span>
                    <span id="info-atomic-number">1</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Atomic Mass:</span>
                    <span id="info-atomic-mass">1.008</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Status:</span>
                    <span id="info-status">Not discovered</span>
                </div>
            </div>
            <div class="info-fun-fact">
                <h4>Fun Fact:</h4>
                <p id="info-fun-fact">Hover over an element to see its information!</p>
            </div>
        `;

        return panel;
    }

    showElementInfo(element) {
        const panel = document.getElementById('element-info-panel');
        if (!panel) return;

        const isDiscovered = window.gameEngine && window.gameEngine.discoveredItems.has(element.id);
        const inventoryCount = window.gameEngine && window.gameEngine.inventory.has(element.id) ? 
            window.gameEngine.inventory.get(element.id).count : 0;

        // Update panel content
        document.getElementById('info-symbol').textContent = element.symbol;
        document.getElementById('info-name').textContent = element.name;
        document.getElementById('info-category').textContent = this.formatCategoryName(element.category);
        document.getElementById('info-atomic-number').textContent = element.atomicNumber;
        document.getElementById('info-atomic-mass').textContent = element.mass;
        
        const statusElement = document.getElementById('info-status');
        if (isDiscovered) {
            statusElement.innerHTML = `<span class="discovered">✅ Discovered (${inventoryCount} in inventory)</span>`;
        } else {
            statusElement.innerHTML = `<span class="not-discovered">❓ Click to discover</span>`;
        }

        // Get fun fact from chemical database
        const funFact = window.chemicalDB ? window.chemicalDB.getElementFunFact(element.symbol) : 'A fascinating element!';
        document.getElementById('info-fun-fact').textContent = funFact;

        // Update panel colors to match element category
        const infoSymbol = document.getElementById('info-symbol');
        infoSymbol.className = `info-symbol ${element.category}`;

        panel.style.display = 'block';
    }

    hideElementInfo() {
        const panel = document.getElementById('element-info-panel');
        if (panel) {
            panel.style.display = 'none';
        }
    }

    formatCategoryName(category) {
        return category.split('-').map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    }

    // Theme toggle functionality
    toggleTheme() {
        const body = document.body;
        const themeBtn = document.getElementById('theme-toggle-btn');
        
        if (body.classList.contains('light-mode')) {
            body.classList.remove('light-mode');
            themeBtn.textContent = '🌙 Dark';
            localStorage.setItem('chemiverse-theme', 'dark');
        } else {
            body.classList.add('light-mode');
            themeBtn.textContent = '☀️ Light';
            localStorage.setItem('chemiverse-theme', 'light');
        }
    }

    // Sound toggle functionality
    toggleSound() {
        const soundBtn = document.getElementById('sound-toggle-btn');
        
        if (window.soundManager) {
            const enabled = window.soundManager.toggle();
            soundBtn.textContent = enabled ? '🔊 Sound' : '🔇 Muted';
            localStorage.setItem('chemiverse-sound', enabled ? 'on' : 'off');
            
            if (enabled) {
                window.soundManager.play('click');
            }
        }
    }

    // Update level display
    updateLevelDisplay() {
        if (!window.gameEngine) return;
        
        const progress = window.gameEngine.getLevelProgress();
        const stats = window.gameEngine.getPlayerStats();
        
        // Update level text
        document.getElementById('current-level').textContent = progress.level;
        
        // Update prestige display
        const prestigeText = document.getElementById('prestige-text');
        const prestigeLevel = document.getElementById('prestige-level');
        
        if (stats.prestigeLevel > 0) {
            prestigeText.style.display = 'inline';
            prestigeLevel.textContent = stats.prestigeLevel;
        } else {
            prestigeText.style.display = 'none';
        }
        
        // Update XP bar
        const xpProgress = document.getElementById('xp-progress');
        const xpText = document.getElementById('xp-text');
        
        xpProgress.style.width = `${progress.progressPercent}%`;
        xpText.textContent = `${progress.experience} / ${progress.nextLevelXP} XP`;
        
        // Update lab selector to reflect newly unlocked labs
    }

    // Show XP gain animation
    showXPGain(amount, reason) {
        const levelDisplay = document.getElementById('level-display');
        const popup = document.createElement('div');
        popup.className = 'xp-gain-popup';
        popup.textContent = `+${amount} XP`;
        
        // Position popup near level display
        const rect = levelDisplay.getBoundingClientRect();
        popup.style.left = `${rect.left + rect.width / 2}px`;
        popup.style.top = `${rect.top}px`;
        
        document.body.appendChild(popup);
        
        // Remove popup after animation
        setTimeout(() => {
            if (popup.parentNode) {
                popup.parentNode.removeChild(popup);
            }
        }, 2000);
    }

    // Show level up animation
    showLevelUp(newLevel, rewards) {
        const levelText = document.querySelector('.level-text');
        levelText.classList.add('leveling-up');
        
        // Play level up sound
        window.soundManager?.play('level_up');
        
        // Show level up notification
        let message = `🎉 LEVEL UP! Welcome to Level ${newLevel}! 🎉`;
        
        if (rewards.title) {
            message += `\n\n🏆 New Title: ${rewards.title}`;
        }
        
        if (rewards.unlockedElements && rewards.unlockedElements.length > 0) {
            message += `\n\n🧪 New Elements: ${rewards.unlockedElements.join(', ')}`;
        }
        
        if (rewards.specialReward) {
            message += `\n\n✨ Special Reward: ${rewards.specialReward}`;
        }
        
        this.showNotification(message, 'level-up', 5000);
        
        // Remove animation class
        setTimeout(() => {
            levelText.classList.remove('leveling-up');
        }, 1500);
    }

    // Enhanced reaction performance with animations and sounds
    async performReaction() {
        if (!window.gameEngine || window.gameEngine.isReacting) return;
        
        // Add reacting animation to reaction zone
        const reactionZone = document.querySelector('.reaction-zone');
        reactionZone.classList.add('reacting');
        
        // Play reaction start sound
        window.soundManager?.play('whoosh');
        
        try {
            const result = await window.gameEngine.performReaction();
            
            // Remove reacting animation
            reactionZone.classList.remove('reacting');
            
            if (result.success) {
                // Success animations and sounds
                this.handleSuccessfulReaction(result);
            } else {
                // Failure animations and sounds
                this.handleFailedReaction(result);
            }
            
            // Update level display
            this.updateLevelDisplay();
            
            // Show XP gain if available
            if (result.xpResult) {
                this.showXPGain(result.xpResult.xpAwarded, result.xpResult.reason);
                
                // Check for level up
                if (result.xpResult.leveledUp) {
                    const rewards = window.gameEngine.onLevelUp();
                    this.showLevelUp(result.xpResult.newLevel, rewards);
                }
            }
            
        } catch (error) {
            console.error('Reaction error:', error);
            reactionZone.classList.remove('reacting');
            reactionZone.classList.add('failure');
            window.soundManager?.play('error');
            
            setTimeout(() => {
                reactionZone.classList.remove('failure');
            }, 500);
        }
    }

    // Handle successful reactions with animations
    handleSuccessfulReaction(result) {
        const reactionZone = document.querySelector('.reaction-zone');
        reactionZone.classList.add('success');
        
        // Determine reaction type for animations and sounds
        let reactionType = 'success';
        if (result.isEasterEgg) {
            reactionType = 'explosion';
        }
        
        // Play appropriate sound
        window.soundManager?.playReactionSound(
            reactionType, 
            result.newDiscoveries.length > 0, 
            result.isEasterEgg
        );
        
        // Animate reaction slots
        this.animateReactionSlots(reactionType);
        
        // Create particle effects
        this.createParticleEffect(reactionType);
        
        // Show fun fact
        if (window.funFactsManager) {
            const fact = window.funFactsManager.getReactionFact(
                [], // reactants - would need to track these
                result.products,
                reactionType
            );
            this.showFunFact(fact);
        }
        
        // Update UI
        this.updateInventory();
        this.updateReactionSlots();
        
        // Show discoveries
        if (result.newDiscoveries.length > 0) {
            result.newDiscoveries.forEach(discovery => {
                this.showDiscovery(discovery);
            });
        }
        
        // Remove success animation
        setTimeout(() => {
            reactionZone.classList.remove('success');
        }, 2000);
    }

    // Handle failed reactions
    handleFailedReaction(result) {
        const reactionZone = document.querySelector('.reaction-zone');
        reactionZone.classList.add('failure');
        
        // Play failure sound
        window.soundManager?.playReactionSound('failure');
        
        // Animate reaction slots with fizz effect
        this.animateReactionSlots('failure');
        
        // Show failure message with fun fact
        if (window.funFactsManager) {
            const fact = window.funFactsManager.getReactionFact([], [], 'failure');
            this.showNotification(`${result.message}\n\n💡 ${fact.text}`, 'error', 4000);
        } else {
            this.showNotification(result.message, 'error');
        }
        
        // Remove failure animation
        setTimeout(() => {
            reactionZone.classList.remove('failure');
        }, 500);
    }

    // Animate reaction slots based on reaction type
    animateReactionSlots(reactionType) {
        const slots = document.querySelectorAll('.reaction-slot .element-icon');
        
        slots.forEach((slot, index) => {
            setTimeout(() => {
                switch (reactionType) {
                    case 'success':
                        slot.classList.add('glowing');
                        setTimeout(() => slot.classList.remove('glowing'), 1500);
                        break;
                    case 'explosion':
                        slot.classList.add('exploding');
                        setTimeout(() => slot.classList.remove('exploding'), 1200);
                        break;
                    case 'failure':
                        slot.classList.add('fizzing');
                        setTimeout(() => slot.classList.remove('fizzing'), 2400);
                        break;
                    default:
                        slot.classList.add('bouncing');
                        setTimeout(() => slot.classList.remove('bouncing'), 600);
                }
            }, index * 100);
        });
    }

    // Create particle effects
    createParticleEffect(reactionType) {
        const reactionZone = document.querySelector('.reaction-zone');
        const rect = reactionZone.getBoundingClientRect();
        
        const particleCount = reactionType === 'explosion' ? 20 : 10;
        const particleClass = reactionType === 'explosion' ? 'red' : 
                           reactionType === 'success' ? 'gold' : 'blue';
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = `particle ${particleClass}`;
            
            // Random position within reaction zone
            particle.style.left = `${rect.left + Math.random() * rect.width}px`;
            particle.style.top = `${rect.top + Math.random() * rect.height}px`;
            
            document.body.appendChild(particle);
            
            // Remove particle after animation
            setTimeout(() => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            }, 1000);
        }
    }

    // Show fun fact notification
    showFunFact(fact) {
        if (!fact) return;
        
        const categoryEmojis = {
            funny: '😄',
            amazing: '🤩',
            weird: '🤔',
            historical: '📚',
            practical: '💡'
        };
        
        const emoji = categoryEmojis[fact.category] || '🧪';
        this.showNotification(`${emoji} Fun Fact: ${fact.text}`, 'fun-fact', 6000);
    }

    // ========================================
    // ENTER CODE MODAL METHODS
    // ========================================

    // Show enter code modal
    showEnterCodeModal() {
        const modal = document.getElementById('enter-code-modal');
        const codeInput = document.getElementById('code-input');
        const codeMessage = document.getElementById('code-message');
        
        // Clear previous input and messages
        codeInput.value = '';
        codeMessage.textContent = '';
        codeMessage.className = 'code-message';
        
        modal.style.display = 'flex';
        modal.classList.add('show');
        
        // Focus on input
        setTimeout(() => {
            codeInput.focus();
        }, 100);
    }

    // Hide enter code modal
    hideEnterCodeModal() {
        const modal = document.getElementById('enter-code-modal');
        modal.classList.remove('show');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    }

    // Redeem code
    redeemCode() {
        const codeInput = document.getElementById('code-input');
        const codeMessage = document.getElementById('code-message');
        const code = codeInput.value.trim();
        
        if (!code) {
            this.showCodeMessage('Please enter a code.', 'error');
            return;
        }

        // Show loading state
        this.showCodeMessage('Redeeming code...', 'info');
        
        // Redeem the code through game engine
        const result = window.gameEngine.redeemCode(code);
        
        if (result.success) {
            // Success - show success message and close modal after delay
            this.showCodeMessage(result.message, 'success');
            
            // Play success sound
            window.soundManager?.playReactionSound('success');
            
            // Update UI to reflect XP changes
            this.updateLevelDisplay();
            
            // Show level up notifications if applicable
            if (result.xpResult && result.xpResult.leveledUp) {
                this.showNotification(`Level Up! You are now level ${result.xpResult.newLevel}!`, 'level-up', 5000);
            }
            
            // Close modal after 3 seconds
            setTimeout(() => {
                this.hideEnterCodeModal();
            }, 3000);
            
        } else {
            // Failure - show error message
            this.showCodeMessage(result.message, 'error');
            
            // Play error sound
            window.soundManager?.playReactionSound('failure');
        }
    }

    // Show message in code modal
    showCodeMessage(message, type) {
        const codeMessage = document.getElementById('code-message');
        codeMessage.textContent = message;
        codeMessage.className = `code-message ${type}`;
    }


    // ========================================
    // QUEST SYSTEM UI METHODS
    // ========================================

    // Show quests modal
    showQuestsModal() {
        const modal = document.getElementById('quests-modal');
        modal.style.display = 'flex';
        modal.classList.add('show');
        
        // Load quest data
        this.updateQuestDisplay();
    }

    // Hide quests modal
    hideQuestsModal() {
        const modal = document.getElementById('quests-modal');
        modal.classList.remove('show');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    }

    // Switch quest tab
    switchQuestTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.quest-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        
        // Show/hide quest lists
        document.querySelectorAll('.quest-list').forEach(list => {
            list.style.display = 'none';
        });
        document.getElementById(`${tabName}-quests`).style.display = 'block';
        
        // Update quest display for the active tab
        this.updateQuestDisplay(tabName);
    }

    // Update quest display
    updateQuestDisplay(activeTab = 'available') {
        if (!window.questSystem) return;
        
        const playerLevel = window.gameEngine?.level || 1;
        
        // Update available quests
        const availableQuests = window.questSystem.getAvailableQuests(playerLevel);
        this.populateQuestList('available-quests', availableQuests, 'available');
        
        // Update active quests
        const activeQuests = window.questSystem.getActiveQuests();
        this.populateQuestList('active-quests', activeQuests, 'active');
        
        // Update completed quests
        const completedQuests = window.questSystem.getCompletedQuests();
        this.populateQuestList('completed-quests', completedQuests, 'completed');
    }

    // Populate quest list
    populateQuestList(containerId, quests, type) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';
        
        if (quests.length === 0) {
            const emptyMessage = document.createElement('div');
            emptyMessage.className = 'quest-empty';
            emptyMessage.innerHTML = this.getEmptyQuestMessage(type);
            container.appendChild(emptyMessage);
            return;
        }
        
        quests.forEach(quest => {
            const questElement = this.createQuestElement(quest, type);
            container.appendChild(questElement);
        });
    }

    // Create quest element
    createQuestElement(quest, type) {
        const questDiv = document.createElement('div');
        questDiv.className = `quest-item ${quest.rarity}`;
        
        const rarityInfo = window.raritySystem?.getRarityInfo(quest.rarity) || { icon: '⚗️', color: '#4CAF50' };
        
        questDiv.innerHTML = `
            <div class="quest-header">
                <div class="quest-icon" style="color: ${rarityInfo.color}">${rarityInfo.icon}</div>
                <div class="quest-title">
                    <h3>${quest.name}</h3>
                    <span class="quest-rarity ${quest.rarity}">${quest.rarity.toUpperCase()}</span>
                </div>
                ${type === 'available' ? `<button class="quest-start-btn" data-quest-id="${quest.id}">Start</button>` : ''}
            </div>
            <div class="quest-description">${quest.description}</div>
            <div class="quest-category">Category: ${quest.category}</div>
            ${type === 'active' && quest.progress !== undefined ? `
                <div class="quest-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${(quest.progress / quest.maxProgress) * 100}%"></div>
                    </div>
                    <span class="progress-text">${quest.progress} / ${quest.maxProgress}</span>
                </div>
            ` : ''}
            <div class="quest-rewards">
                <strong>Rewards:</strong>
                ${quest.rewards.xp ? `${quest.rewards.xp} XP` : ''}
                ${quest.rewards.elements ? `, Elements: ${quest.rewards.elements.join(', ')}` : ''}
                ${quest.rewards.title ? `, Title: "${quest.rewards.title}"` : ''}
            </div>
        `;
        
        // Add start quest functionality
        if (type === 'available') {
            const startBtn = questDiv.querySelector('.quest-start-btn');
            startBtn.addEventListener('click', () => {
                this.startQuest(quest.id);
            });
        }
        
        return questDiv;
    }

    // Start a quest
    startQuest(questId) {
        if (!window.questSystem) return;
        
        const success = window.questSystem.startQuest(questId);
        if (success) {
            this.updateQuestDisplay();
            this.showNotification('Quest started!', 'quest-start', 3000);
        } else {
            this.showNotification('Cannot start this quest right now.', 'error', 3000);
        }
    }

    // Show quest completion notification
    showQuestComplete(quest) {
        const rarityInfo = window.raritySystem?.getRarityInfo(quest.rarity) || { icon: '⚗️' };
        
        this.showNotification(
            `🎉 Quest Complete: ${quest.name}! ${rarityInfo.icon}`,
            'quest-complete',
            5000
        );
        
        // Play success sound
        window.soundManager?.playReactionSound('success');
        
        // Update quest display if modal is open
        const questModal = document.getElementById('quests-modal');
        if (questModal.style.display === 'flex') {
            this.updateQuestDisplay();
        }
    }

    // Get empty quest message
    getEmptyQuestMessage(type) {
        const messages = {
            'available': '🎯 No quests available at your current level. Keep progressing!',
            'active': '📋 No active quests. Start some quests to see them here!',
            'completed': '🏆 No completed quests yet. Complete some quests to see them here!'
        };
        return messages[type] || 'No quests found.';
    }

    // ========================================
    // RESET SYSTEM UI METHODS
    // ========================================

    // Show reset modal
    showResetModal() {
        const modal = document.getElementById('reset-modal');
        modal.style.display = 'flex';
        modal.classList.add('show');
        
        // Load reset options
        this.updateResetOptions();
    }

    // Hide reset modal
    hideResetModal() {
        const modal = document.getElementById('reset-modal');
        modal.classList.remove('show');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
        
        // Hide confirmation if showing
        this.hideResetConfirmation();
    }

    // Update reset options
    updateResetOptions() {
        const container = document.getElementById('reset-options');
        const resetOptions = window.gameEngine?.getResetOptions() || [];
        
        container.innerHTML = '';
        
        resetOptions.forEach(option => {
            const optionDiv = document.createElement('div');
            optionDiv.className = `reset-option ${option.dangerous ? 'dangerous' : ''}`;
            
            optionDiv.innerHTML = `
                <div class="reset-option-header">
                    <h3>${option.name}</h3>
                    ${option.dangerous ? '<span class="danger-badge">⚠️ DANGEROUS</span>' : ''}
                </div>
                <div class="reset-option-description">${option.description}</div>
                <button class="reset-option-btn ${option.dangerous ? 'btn-danger' : 'btn-secondary'}" 
                        data-reset-type="${option.id}">
                    ${option.name}
                </button>
            `;
            
            // Add click handler
            const btn = optionDiv.querySelector('.reset-option-btn');
            btn.addEventListener('click', () => {
                this.showResetConfirmation(option);
            });
            
            container.appendChild(optionDiv);
        });
    }

    // Show reset confirmation
    showResetConfirmation(option) {
        this.selectedResetOption = option;
        
        const confirmation = document.getElementById('reset-confirmation');
        const warning = document.getElementById('reset-warning');
        
        warning.textContent = option.warning;
        warning.className = `reset-warning ${option.dangerous ? 'dangerous' : ''}`;
        
        confirmation.style.display = 'block';
        
        // Hide options
        document.getElementById('reset-options').style.display = 'none';
    }

    // Hide reset confirmation
    hideResetConfirmation() {
        const confirmation = document.getElementById('reset-confirmation');
        confirmation.style.display = 'none';
        
        // Show options again
        document.getElementById('reset-options').style.display = 'block';
        
        this.selectedResetOption = null;
    }

    // Execute reset
    executeReset() {
        if (!this.selectedResetOption || !window.gameEngine) return;
        
        const result = window.gameEngine.executeReset(this.selectedResetOption.id);
        
        if (result.success) {
            this.showNotification(result.message, 'success', 5000);
            
            // Close modal
            this.hideResetModal();
            
            // Update UI to reflect changes
            this.updateUI();
            
            // Reload page for full reset
            if (this.selectedResetOption.id === 'full') {
                setTimeout(() => {
                    location.reload();
                }, 2000);
            }
        } else {
            this.showNotification(result.message, 'error', 5000);
        }
    }

    // ========================================
    // RARITY SYSTEM UI ENHANCEMENTS
    // ========================================

    // Enhanced discovery notification with rarity
    showDiscoveryWithRarity(discovery) {
        const notification = document.getElementById('discovery-notification');
        const nameElement = document.getElementById('discovery-name');
        
        // Get rarity information
        const rarity = window.raritySystem?.getRarity(discovery.id) || 'common';
        const rarityInfo = window.raritySystem?.getRarityInfo(rarity) || { icon: '⚗️', color: '#4CAF50' };
        
        // Apply rarity effects
        const enhancedDiscovery = window.raritySystem?.applyRarityEffects(discovery, rarity) || discovery;
        
        // Update notification content
        nameElement.innerHTML = `
            <span class="rarity-icon" style="color: ${rarityInfo.color}">${rarityInfo.icon}</span>
            <span class="discovery-name-text">${enhancedDiscovery.name}</span>
            <span class="rarity-badge ${rarity}">${rarity.toUpperCase()}</span>
        `;
        
        // Add rarity-specific effects
        notification.className = `discovery-notification ${rarity}`;
        
        // Show notification with enhanced effects
        notification.style.display = 'flex';
        notification.classList.add('show');
        
        // Play rarity-specific sound
        if (enhancedDiscovery.effects && enhancedDiscovery.effects.sound) {
            window.soundManager?.playReactionSound(enhancedDiscovery.effects.sound);
        }
        
        // Add particle effects for higher rarities
        if (rarity !== 'common') {
            this.addDiscoveryParticles(notification, enhancedDiscovery.effects);
        }
        
        // Auto-hide after delay
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.style.display = 'none';
                notification.className = 'discovery-notification'; // Reset class
            }, 500);
        }, 4000);
    }

    // Add particle effects for discoveries
    addDiscoveryParticles(container, effects) {
        if (!effects || !effects.particles) return;
        
        const particles = effects.particles.split('');
        
        for (let i = 0; i < 10; i++) {
            const particle = document.createElement('div');
            particle.className = 'discovery-particle';
            particle.textContent = particles[Math.floor(Math.random() * particles.length)];
            particle.style.cssText = `
                position: absolute;
                font-size: ${Math.random() * 20 + 15}px;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: particleFloat 2s ease-out forwards;
                pointer-events: none;
                z-index: 1000;
            `;
            
            container.appendChild(particle);
            
            // Remove particle after animation
            setTimeout(() => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            }, 2000);
        }
    }
}

// Create global UI controller instance
window.uiController = new UIController();

// Add debug methods to global scope for testing
window.testLabs = () => window.uiController.testLabUnlocking();
