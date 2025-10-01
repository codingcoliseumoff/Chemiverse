// Touch Handler for Mobile Drag and Drop
class TouchHandler {
    constructor() {
        this.isDragging = false;
        this.draggedElement = null;
        this.draggedItem = null;
        this.touchOffset = { x: 0, y: 0 };
        this.ghostElement = null;
        this.dropZones = [];
        this.currentDropZone = null;
        
        // Mobile selection system
        this.selectedElement = null;
        this.selectedItem = null;
        this.selectionMode = false;
        this.isMobilePhone = this.detectMobilePhone();
        
        // Swipe gesture detection
        this.swipeStartX = 0;
        this.swipeStartY = 0;
        this.swipeStartTime = 0;
        this.minSwipeDistance = 50;
        this.maxSwipeTime = 300;
        
        // Debug info
        this.debugMode = true;
        this.touchEvents = [];
        
        this.initializeTouchEvents();
        this.initializeSwipeGestures();
        this.createDebugPanel();
        this.createMobileSelectionUI();
    }

    initializeTouchEvents() {
        // Add touch events to existing elements
        this.updateTouchEvents();
        
        // Listen for dynamic content changes
        const observer = new MutationObserver(() => {
            this.updateTouchEvents();
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    updateTouchEvents() {
        console.log('Updating touch events...');
        
        // Add touch events to draggable elements
        const draggableElements = document.querySelectorAll('.element-icon[draggable="true"]');
        console.log(`Found ${draggableElements.length} draggable elements`);
        
        draggableElements.forEach((element, index) => {
            if (!element.dataset.touchEnabled) {
                console.log(`Adding touch events to element ${index}:`, element.dataset.itemId);
                this.addTouchEventsToDraggable(element);
                element.dataset.touchEnabled = 'true';
            }
        });

        // Update drop zones
        this.updateDropZones();
        console.log(`Updated ${this.dropZones.length} drop zones`);
    }

    detectMobilePhone() {
        const userAgent = navigator.userAgent.toLowerCase();
        const isMobile = /android|webos|iphone|ipod|blackberry|iemobile|opera mini/i.test(userAgent);
        const isSmallScreen = window.innerWidth <= 768; // Increased threshold for better mobile detection
        const isTouch = 'ontouchstart' in window;
        
        // Enhanced device detection
        this.isIOS = /ipad|iphone|ipod/.test(userAgent);
        this.isAndroid = /android/.test(userAgent);
        this.deviceType = this.isIOS ? 'ios' : this.isAndroid ? 'android' : 'other';
        
        this.logDebug(`Device detection - Mobile: ${isMobile}, Small: ${isSmallScreen}, Touch: ${isTouch}, Type: ${this.deviceType}`);
        return isMobile && isSmallScreen && isTouch;
    }

    addTouchEventsToDraggable(element) {
        // Enhanced touch support for all mobile devices
        if (this.isMobilePhone) {
            // Mobile phone: use both selection and improved drag & drop
            element.addEventListener('touchstart', (e) => this.handleMobileTouchStart(e, element), { passive: false });
            element.addEventListener('touchmove', (e) => this.handleMobileTouchMove(e), { passive: false });
            element.addEventListener('touchend', (e) => this.handleMobileTouchEnd(e), { passive: false });
            element.addEventListener('touchcancel', (e) => this.handleTouchCancel(e), { passive: false });
            
            // Fallback click handler for devices with poor touch support
            element.addEventListener('click', (e) => this.handleMobileSelection(e, element), { passive: true });
        } else {
            // Desktop/Tablet: use standard drag & drop
            element.addEventListener('touchstart', (e) => this.handleTouchStart(e, element), { passive: false });
            element.addEventListener('touchmove', (e) => this.handleTouchMove(e), { passive: false });
            element.addEventListener('touchend', (e) => this.handleTouchEnd(e), { passive: false });
            element.addEventListener('touchcancel', (e) => this.handleTouchCancel(e), { passive: false });
        }
    }

    updateDropZones() {
        this.dropZones = Array.from(document.querySelectorAll('.reaction-slot, .dynamic-reaction-slot'));
    }

    handleTouchStart(e, element) {
        try {
            this.logDebug(`Touch start on ${element.dataset.itemId || 'unknown'}`);
            
            // Prevent default to avoid scrolling
            e.preventDefault();
            e.stopPropagation();
            
            if (!e.touches || e.touches.length === 0) {
                this.logDebug('ERROR: No touches detected');
                return;
            }
            
            const touch = e.touches[0];
            const rect = element.getBoundingClientRect();
            
            this.isDragging = true;
            this.draggedElement = element;
            this.draggedItem = this.getItemFromElement(element);
            
            this.logDebug(`Dragging: ${this.draggedItem?.name || 'unknown item'}`);
            
            // Calculate touch offset
            this.touchOffset = {
                x: touch.clientX - rect.left,
                y: touch.clientY - rect.top
            };
            
            // Create ghost element
            this.createGhostElement(element, touch);
            
            // Add dragging class
            element.classList.add('touch-dragging');
            
            // Haptic feedback if available
            if (navigator.vibrate) {
                navigator.vibrate(50);
            }
            
            this.logDebug('Drag started successfully');
        } catch (error) {
            this.logDebug(`ERROR in touchstart: ${error.message}`);
        }
    }

    handleTouchMove(e) {
        try {
            if (!this.isDragging || !this.ghostElement) return;
            
            e.preventDefault();
            e.stopPropagation();
            
            if (!e.touches || e.touches.length === 0) {
                console.warn('No touches detected in touchmove event');
                return;
            }
            
            const touch = e.touches[0];
            
            // Update ghost element position
            this.ghostElement.style.left = (touch.clientX - this.touchOffset.x) + 'px';
            this.ghostElement.style.top = (touch.clientY - this.touchOffset.y) + 'px';
            
            // Check for drop zones
            this.checkDropZones(touch.clientX, touch.clientY);
        } catch (error) {
            console.error('Error in handleTouchMove:', error);
        }
    }

    handleTouchEnd(e) {
        try {
            this.logDebug('Touch end detected');
            
            if (!this.isDragging) {
                this.logDebug('Not dragging, ignoring touch end');
                return;
            }
            
            e.preventDefault();
            e.stopPropagation();
            
            if (!e.changedTouches || e.changedTouches.length === 0) {
                this.logDebug('ERROR: No changedTouches detected');
                this.cleanup();
                return;
            }
            
            const touch = e.changedTouches[0];
            
            // Try to drop on current drop zone
            if (this.currentDropZone && this.draggedItem) {
                this.logDebug(`Dropping ${this.draggedItem.name} on zone`);
                this.performDrop(this.currentDropZone, this.draggedItem);
                
                // Success haptic feedback
                if (navigator.vibrate) {
                    navigator.vibrate([50, 50, 50]);
                }
            } else {
                this.logDebug(`Drop failed - Zone: ${!!this.currentDropZone}, Item: ${!!this.draggedItem}`);
            }
            
            this.cleanup();
        } catch (error) {
            this.logDebug(`ERROR in touchend: ${error.message}`);
            this.cleanup();
        }
    }

    handleTouchCancel(e) {
        this.cleanup();
    }

    // Enhanced mobile touch handlers for Android/iOS
    handleMobileTouchStart(e, element) {
        try {
            this.logDebug(`Mobile touch start on ${element.dataset.itemId || 'unknown'} (${this.deviceType})`);
            
            // Store touch start time and position for gesture detection
            this.touchStartTime = Date.now();
            this.touchStartPos = {
                x: e.touches[0].clientX,
                y: e.touches[0].clientY
            };
            
            // Prevent default behavior
            e.preventDefault();
            e.stopPropagation();
            
            if (!e.touches || e.touches.length === 0) {
                this.logDebug('ERROR: No touches detected');
                return;
            }
            
            const touch = e.touches[0];
            const rect = element.getBoundingClientRect();
            
            // Set up drag state
            this.isDragging = false; // Will be set to true on move
            this.draggedElement = element;
            this.draggedItem = this.getItemFromElement(element);
            
            this.logDebug(`Mobile dragging: ${this.draggedItem?.name || 'unknown item'}`);
            
            // Calculate touch offset
            this.touchOffset = {
                x: touch.clientX - rect.left,
                y: touch.clientY - rect.top
            };
            
            // Add visual feedback
            element.classList.add('touch-pressed');
            
            // Device-specific haptic feedback
            if (navigator.vibrate) {
                if (this.isIOS) {
                    navigator.vibrate(30); // Shorter vibration for iOS
                } else if (this.isAndroid) {
                    navigator.vibrate(50); // Standard vibration for Android
                }
            }
            
            this.logDebug('Mobile drag prepared successfully');
        } catch (error) {
            this.logDebug(`ERROR in mobile touchstart: ${error.message}`);
        }
    }

    handleMobileTouchMove(e) {
        try {
            if (!this.draggedElement) return;
            
            e.preventDefault();
            e.stopPropagation();
            
            if (!e.touches || e.touches.length === 0) {
                console.warn('No touches detected in mobile touchmove event');
                return;
            }
            
            const touch = e.touches[0];
            const moveDistance = Math.sqrt(
                Math.pow(touch.clientX - this.touchStartPos.x, 2) + 
                Math.pow(touch.clientY - this.touchStartPos.y, 2)
            );
            
            // Start dragging if moved enough distance
            if (!this.isDragging && moveDistance > 10) {
                this.isDragging = true;
                this.createGhostElement(this.draggedElement, touch);
                this.draggedElement.classList.remove('touch-pressed');
                this.draggedElement.classList.add('touch-dragging');
                this.logDebug('Mobile drag started');
            }
            
            if (this.isDragging && this.ghostElement) {
                // Update ghost element position with smooth movement
                this.ghostElement.style.left = (touch.clientX - this.touchOffset.x) + 'px';
                this.ghostElement.style.top = (touch.clientY - this.touchOffset.y) + 'px';
                
                // Check for drop zones
                this.checkDropZones(touch.clientX, touch.clientY);
            }
        } catch (error) {
            console.error('Error in handleMobileTouchMove:', error);
        }
    }

    handleMobileTouchEnd(e) {
        try {
            this.logDebug('Mobile touch end detected');
            
            if (!this.draggedElement) {
                this.logDebug('No dragged element, ignoring mobile touch end');
                return;
            }
            
            e.preventDefault();
            e.stopPropagation();
            
            const touchDuration = Date.now() - this.touchStartTime;
            
            // If it was a short touch without dragging, treat as selection
            if (!this.isDragging && touchDuration < 300) {
                this.draggedElement.classList.remove('touch-pressed');
                this.handleMobileSelection(e, this.draggedElement);
                this.cleanup();
                return;
            }
            
            if (!e.changedTouches || e.changedTouches.length === 0) {
                this.logDebug('ERROR: No changedTouches detected in mobile touch end');
                this.cleanup();
                return;
            }
            
            const touch = e.changedTouches[0];
            
            // Try to drop on current drop zone
            if (this.currentDropZone && this.draggedItem && this.isDragging) {
                this.logDebug(`Mobile dropping ${this.draggedItem.name} on zone`);
                this.performDrop(this.currentDropZone, this.draggedItem);
                
                // Success haptic feedback
                if (navigator.vibrate) {
                    if (this.isIOS) {
                        navigator.vibrate([30, 30, 30]); // iOS pattern
                    } else if (this.isAndroid) {
                        navigator.vibrate([50, 50, 50]); // Android pattern
                    }
                }
            } else if (this.isDragging) {
                this.logDebug(`Mobile drop failed - Zone: ${!!this.currentDropZone}, Item: ${!!this.draggedItem}`);
                
                // Failure haptic feedback
                if (navigator.vibrate) {
                    navigator.vibrate(100);
                }
            }
            
            this.cleanup();
        } catch (error) {
            this.logDebug(`ERROR in mobile touchend: ${error.message}`);
            this.cleanup();
        }
    }

    // Mobile Selection System
    handleMobileSelection(e, element) {
        try {
            e.preventDefault();
            e.stopPropagation();
            
            const item = this.getItemFromElement(element);
            if (!item) {
                this.logDebug('No item found for element');
                return;
            }

            // If no element is selected, select this one
            if (!this.selectedElement) {
                this.selectElement(element, item);
            } else if (this.selectedElement === element) {
                // Clicking the same element deselects it
                this.deselectElement();
            } else {
                // Different element selected, switch selection
                this.deselectElement();
                this.selectElement(element, item);
            }
            
            // Haptic feedback
            if (navigator.vibrate) {
                navigator.vibrate(50);
            }
            
        } catch (error) {
            this.logDebug(`ERROR in mobile selection: ${error.message}`);
        }
    }

    selectElement(element, item) {
        this.selectedElement = element;
        this.selectedItem = item;
        this.selectionMode = true;
        
        // Visual feedback
        element.classList.add('mobile-selected');
        
        // Show mobile UI
        this.showMobileSelectionUI(item);
        
        // Make drop zones clickable
        this.enableMobileDropZones();
        
        this.logDebug(`Selected: ${item.name}`);
    }

    deselectElement() {
        if (this.selectedElement) {
            this.selectedElement.classList.remove('mobile-selected');
        }
        
        this.selectedElement = null;
        this.selectedItem = null;
        this.selectionMode = false;
        
        // Hide mobile UI
        this.hideMobileSelectionUI();
        
        // Disable drop zones
        this.disableMobileDropZones();
        
        this.logDebug('Deselected element');
    }

    enableMobileDropZones() {
        this.dropZones.forEach(zone => {
            zone.classList.add('mobile-drop-active');
            zone.addEventListener('click', this.handleMobileDropZoneClick.bind(this));
        });
    }

    disableMobileDropZones() {
        this.dropZones.forEach(zone => {
            zone.classList.remove('mobile-drop-active');
            zone.removeEventListener('click', this.handleMobileDropZoneClick.bind(this));
        });
    }

    handleMobileDropZoneClick(e) {
        e.preventDefault();
        e.stopPropagation();
        
        if (!this.selectedItem || !this.selectionMode) return;
        
        const dropZone = e.currentTarget;
        this.logDebug(`Dropping ${this.selectedItem.name} on zone`);
        
        // Perform the drop
        this.performDrop(dropZone, this.selectedItem);
        
        // Deselect after successful drop
        this.deselectElement();
        
        // Success haptic feedback
        if (navigator.vibrate) {
            navigator.vibrate([50, 50, 50]);
        }
    }

    createGhostElement(originalElement, touch) {
        this.ghostElement = originalElement.cloneNode(true);
        this.ghostElement.classList.add('touch-ghost');
        this.ghostElement.style.position = 'fixed';
        this.ghostElement.style.pointerEvents = 'none';
        this.ghostElement.style.zIndex = '10000';
        this.ghostElement.style.opacity = '0.8';
        this.ghostElement.style.transform = 'scale(1.1)';
        this.ghostElement.style.transition = 'none';
        this.ghostElement.style.left = (touch.clientX - this.touchOffset.x) + 'px';
        this.ghostElement.style.top = (touch.clientY - this.touchOffset.y) + 'px';
        
        document.body.appendChild(this.ghostElement);
    }

    checkDropZones(x, y) {
        // Clear previous drop zone highlighting
        if (this.currentDropZone) {
            this.currentDropZone.classList.remove('touch-drag-over');
        }
        
        this.currentDropZone = null;
        
        // Find drop zone under touch point
        const elementUnderTouch = document.elementFromPoint(x, y);
        if (elementUnderTouch) {
            const dropZone = elementUnderTouch.closest('.reaction-slot, .dynamic-reaction-slot');
            if (dropZone && this.dropZones.includes(dropZone)) {
                this.currentDropZone = dropZone;
                dropZone.classList.add('touch-drag-over');
            }
        }
    }

    performDrop(dropZone, item) {
        // Get slot ID from drop zone
        const slotId = dropZone.dataset.slotId || dropZone.id;
        
        // Use existing UI controller method to update slot
        if (window.uiController && window.uiController.updateSlotElement) {
            window.uiController.updateSlotElement(slotId, item.id);
        } else if (window.uiController && window.uiController.addElementToSlot) {
            window.uiController.addElementToSlot(slotId, item.id);
        }
        
        // Visual feedback
        dropZone.classList.add('touch-drop-success');
        setTimeout(() => {
            dropZone.classList.remove('touch-drop-success');
        }, 300);
    }

    getItemFromElement(element) {
        const itemId = element.dataset.itemId;
        if (!itemId) return null;
        
        // Try to get item from game engine
        if (window.gameEngine && window.gameEngine.getElementData) {
            return window.gameEngine.getElementData(itemId);
        }
        
        // Fallback: create basic item object
        return {
            id: itemId,
            name: element.textContent || itemId,
            symbol: element.textContent || itemId
        };
    }

    cleanup() {
        this.isDragging = false;
        
        if (this.draggedElement) {
            this.draggedElement.classList.remove('touch-dragging', 'touch-pressed');
            this.draggedElement = null;
        }
        
        if (this.ghostElement) {
            this.ghostElement.remove();
            this.ghostElement = null;
        }
        
        if (this.currentDropZone) {
            this.currentDropZone.classList.remove('touch-drag-over');
            this.currentDropZone = null;
        }
        
        this.draggedItem = null;
        this.touchStartTime = null;
        this.touchStartPos = null;
    }

    // Public method to enable touch on new elements
    enableTouchForElement(element) {
        if (element && element.draggable && !element.dataset.touchEnabled) {
            this.addTouchEventsToDraggable(element);
            element.dataset.touchEnabled = 'true';
        }
    }

    // Public method to refresh drop zones
    refreshDropZones() {
        this.updateDropZones();
    }

    initializeSwipeGestures() {
        // Add swipe gestures to inventory for easier navigation
        const inventoryGrid = document.getElementById('inventory-grid');
        if (inventoryGrid) {
            this.addSwipeGestures(inventoryGrid);
        }
        
        // Add swipe gestures to modals for closing
        const modals = document.querySelectorAll('.modal-overlay');
        modals.forEach(modal => {
            this.addSwipeGestures(modal, 'modal');
        });
    }

    addSwipeGestures(element, type = 'inventory') {
        element.addEventListener('touchstart', (e) => {
            if (this.isDragging) return; // Don't interfere with drag operations
            
            const touch = e.touches[0];
            this.swipeStartX = touch.clientX;
            this.swipeStartY = touch.clientY;
            this.swipeStartTime = Date.now();
        }, { passive: true });

        element.addEventListener('touchend', (e) => {
            if (this.isDragging) return; // Don't interfere with drag operations
            
            const touch = e.changedTouches[0];
            const deltaX = touch.clientX - this.swipeStartX;
            const deltaY = touch.clientY - this.swipeStartY;
            const deltaTime = Date.now() - this.swipeStartTime;
            
            // Check if it's a valid swipe
            if (deltaTime < this.maxSwipeTime) {
                const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
                
                if (distance > this.minSwipeDistance) {
                    const angle = Math.atan2(deltaY, deltaX) * 180 / Math.PI;
                    this.handleSwipe(angle, type, element);
                }
            }
        }, { passive: true });
    }

    handleSwipe(angle, type, element) {
        // Normalize angle to 0-360
        const normalizedAngle = (angle + 360) % 360;
        
        if (type === 'modal') {
            // Swipe down to close modal (270° ± 45°)
            if (normalizedAngle > 225 && normalizedAngle < 315) {
                const closeBtn = element.querySelector('.close-btn');
                if (closeBtn) {
                    closeBtn.click();
                    
                    // Haptic feedback
                    if (navigator.vibrate) {
                        navigator.vibrate(50);
                    }
                }
            }
        } else if (type === 'inventory') {
            // Horizontal swipes for inventory navigation
            if ((normalizedAngle > 315 || normalizedAngle < 45)) {
                // Swipe right - scroll left
                element.scrollBy({ left: -100, behavior: 'smooth' });
            } else if (normalizedAngle > 135 && normalizedAngle < 225) {
                // Swipe left - scroll right
                element.scrollBy({ left: 100, behavior: 'smooth' });
            }
        }
    }

    createDebugPanel() {
        if (!this.debugMode) return;
        
        const debugPanel = document.createElement('div');
        debugPanel.id = 'touch-debug-panel';
        debugPanel.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            width: 250px;
            max-height: 200px;
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 10px;
            border-radius: 8px;
            font-size: 12px;
            z-index: 10001;
            overflow-y: auto;
            display: none;
        `;
        
        debugPanel.innerHTML = `
            <div style="font-weight: bold; margin-bottom: 5px;">Touch Debug Info</div>
            <div style="font-size: 10px; margin-bottom: 5px; color: #ccc;">
                Mode: ${this.isMobilePhone ? 'Mobile Selection' : 'Drag & Drop'}<br>
                Screen: ${window.innerWidth}x${window.innerHeight}
            </div>
            <div id="debug-content">Waiting for touch events...</div>
            <button onclick="window.touchHandler.toggleDebug()" style="margin-top: 5px; padding: 2px 6px; font-size: 10px;">Toggle</button>
        `;
        
        document.body.appendChild(debugPanel);
        
        // Show debug panel on mobile
        if (window.innerWidth <= 768) {
            debugPanel.style.display = 'block';
        }
    }

    logDebug(message) {
        if (!this.debugMode) return;
        
        this.touchEvents.unshift(`${new Date().toLocaleTimeString()}: ${message}`);
        if (this.touchEvents.length > 10) {
            this.touchEvents.pop();
        }
        
        const debugContent = document.getElementById('debug-content');
        if (debugContent) {
            debugContent.innerHTML = this.touchEvents.join('<br>');
        }
        
        console.log('TouchHandler:', message);
    }

    toggleDebug() {
        const panel = document.getElementById('touch-debug-panel');
        if (panel) {
            panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
        }
    }

    createMobileSelectionUI() {
        if (!this.isMobilePhone) return;
        
        // Create mobile selection banner
        const banner = document.createElement('div');
        banner.id = 'mobile-selection-banner';
        banner.style.cssText = `
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 15px;
            text-align: center;
            z-index: 10000;
            transform: translateY(100%);
            transition: transform 0.3s ease;
            box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.3);
        `;
        
        banner.innerHTML = `
            <div style="font-weight: bold; margin-bottom: 5px;">📱 Mobile Mode</div>
            <div id="selection-status">Tap an element to select it</div>
            <button onclick="window.touchHandler.deselectElement()" 
                    style="margin-top: 8px; padding: 6px 12px; background: rgba(255,255,255,0.2); 
                           border: none; border-radius: 4px; color: white; font-size: 12px;">
                Cancel Selection
            </button>
        `;
        
        document.body.appendChild(banner);
        
        // Show instructions initially
        setTimeout(() => {
            banner.style.transform = 'translateY(0)';
            setTimeout(() => {
                banner.style.transform = 'translateY(100%)';
            }, 3000);
        }, 1000);
    }

    showMobileSelectionUI(item) {
        const banner = document.getElementById('mobile-selection-banner');
        const status = document.getElementById('selection-status');
        
        if (banner && status) {
            status.innerHTML = `
                <div style="font-size: 14px; font-weight: bold;">${item.name} Selected</div>
                <div style="font-size: 12px; opacity: 0.9;">Tap a reaction box to place it</div>
            `;
            banner.style.transform = 'translateY(0)';
        }
    }

    hideMobileSelectionUI() {
        const banner = document.getElementById('mobile-selection-banner');
        const status = document.getElementById('selection-status');
        
        if (banner && status) {
            status.textContent = 'Tap an element to select it';
            banner.style.transform = 'translateY(100%)';
        }
    }
}

// Initialize touch handler when DOM is ready (single initialization)
function initializeTouchHandler() {
    if (!window.touchHandler) {
        console.log('Initializing TouchHandler...');
        window.touchHandler = new TouchHandler();
        console.log('TouchHandler initialized successfully');
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeTouchHandler);
} else {
    initializeTouchHandler();
}
