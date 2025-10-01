/**
 * Auto-Resize Text System
 * Automatically resizes text to fit perfectly inside containers
 */

class AutoResizeText {
    constructor() {
        this.resizeObserver = null;
        this.init();
    }

    init() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupAutoResize());
        } else {
            this.setupAutoResize();
        }
    }

    setupAutoResize() {
        // Setup ResizeObserver for responsive resizing
        if (window.ResizeObserver) {
            this.resizeObserver = new ResizeObserver(entries => {
                entries.forEach(entry => {
                    this.resizeTextToFit(entry.target);
                });
            });
        }

        // Initial resize for all auto-fit elements
        this.resizeAllElements();

        // Setup mutation observer for dynamic content
        this.setupMutationObserver();

        // Resize on window resize as fallback
        window.addEventListener('resize', () => {
            setTimeout(() => this.resizeAllElements(), 100);
        });

        // Listen for inventory updates
        document.addEventListener('inventoryUpdated', () => {
            setTimeout(() => this.resizeAllElements(), 50);
        });

        // Listen for reaction slot updates
        document.addEventListener('reactionSlotsUpdated', () => {
            setTimeout(() => this.resizeAllElements(), 50);
        });
    }

    setupMutationObserver() {
        const observer = new MutationObserver(mutations => {
            mutations.forEach(mutation => {
                if (mutation.type === 'childList') {
                    mutation.addedNodes.forEach(node => {
                        if (node.nodeType === Node.ELEMENT_NODE) {
                            this.processNewElement(node);
                        }
                    });
                }
            });
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    processNewElement(element) {
        // Check if the element or its children need auto-resizing
        const autoFitElements = element.querySelectorAll ? 
            element.querySelectorAll('.auto-fit-text, .element-icon, .quest-name, .element-display, .element-symbol') : [];
        
        if (element.matches && element.matches('.auto-fit-text, .element-icon, .quest-name, .element-display, .element-symbol')) {
            this.setupElementResize(element);
        }

        autoFitElements.forEach(el => this.setupElementResize(el));
    }

    setupElementResize(element) {
        // Add to ResizeObserver if available
        if (this.resizeObserver) {
            this.resizeObserver.observe(element);
        }

        // Initial resize
        this.resizeTextToFit(element);
    }

    resizeAllElements() {
        const selectors = [
            '.auto-fit-text',
            '.element-icon',
            '.quest-name',
            '.element-display',
            '.element-symbol',
            '.element-name',
            '.chemidex-entry h3',
            '.dynamic-reaction-slot .element-display',
            '.reaction-slot .element-display'
        ];

        selectors.forEach(selector => {
            document.querySelectorAll(selector).forEach(element => {
                this.resizeTextToFit(element);
            });
        });
    }

    resizeTextToFit(element) {
        if (!element || !element.textContent.trim()) return;

        const container = element.closest('.fit-container') || element.parentElement || element;
        const containerWidth = container.offsetWidth;
        const containerHeight = container.offsetHeight;

        if (containerWidth <= 0 || containerHeight <= 0) return;

        // Get font size constraints from CSS custom properties
        const computedStyle = getComputedStyle(element);
        const maxFontSize = parseInt(computedStyle.getPropertyValue('--max-font-size')) || 
                           parseInt(element.getAttribute('data-max-font-size')) || 
                           (element.classList.contains('element-icon') ? 16 : 48);
        const minFontSize = parseInt(computedStyle.getPropertyValue('--min-font-size')) || 
                           parseInt(element.getAttribute('data-min-font-size')) || 
                           (element.classList.contains('element-icon') ? 8 : 10);

        // Binary search for optimal font size
        let low = minFontSize;
        let high = maxFontSize;
        let optimalSize = minFontSize;

        // Store original styles
        const originalWhiteSpace = element.style.whiteSpace;
        const originalOverflow = element.style.overflow;
        
        // Temporarily set styles for measurement
        element.style.whiteSpace = 'nowrap';
        element.style.overflow = 'visible';

        while (low <= high) {
            const mid = Math.floor((low + high) / 2);
            element.style.fontSize = mid + 'px';

            const textWidth = element.scrollWidth;
            const textHeight = element.scrollHeight;

            // Check if text fits with some padding
            const padding = Math.min(containerWidth, containerHeight) * 0.1;
            const fitsWidth = textWidth <= (containerWidth - padding);
            const fitsHeight = textHeight <= (containerHeight - padding);

            if (fitsWidth && fitsHeight) {
                optimalSize = mid;
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }

        // Apply optimal font size
        element.style.fontSize = optimalSize + 'px';

        // Restore original styles
        element.style.whiteSpace = originalWhiteSpace;
        element.style.overflow = originalOverflow;

        // Add fitted class for styling
        element.classList.add('text-fitted');

        // Special handling for element icons with long text
        if (element.classList.contains('element-icon')) {
            const textLength = element.textContent.length;
            if (textLength > 4) {
                // For longer compound names, allow wrapping and reduce size
                element.style.whiteSpace = 'normal';
                element.style.lineHeight = '0.9';
                element.style.fontSize = Math.max(optimalSize * 0.85, minFontSize) + 'px';
            } else if (textLength > 2) {
                // For medium length text, slightly reduce size
                element.style.fontSize = Math.max(optimalSize * 0.9, minFontSize) + 'px';
            }
        } else if (containerWidth < 100 && element.textContent.length > 3) {
            // Handle multi-line text for small containers
            element.style.whiteSpace = 'normal';
            element.style.lineHeight = '1';
            element.style.fontSize = Math.max(optimalSize * 0.8, minFontSize) + 'px';
        }
    }

    // Method to manually trigger resize for specific element
    resizeElement(element) {
        if (element) {
            this.resizeTextToFit(element);
        }
    }

    // Method to add new elements to auto-resize system
    addElement(element) {
        if (element) {
            this.setupElementResize(element);
        }
    }
}

// Initialize the auto-resize system
const autoResizeText = new AutoResizeText();

// Export for use in other scripts
if (typeof window !== 'undefined') {
    window.AutoResizeText = AutoResizeText;
    window.autoResizeText = autoResizeText;
}

// Add utility functions to window for easy access
window.resizeTextToFit = (element) => autoResizeText.resizeElement(element);
window.addAutoResizeElement = (element) => autoResizeText.addElement(element);
window.resizeAllText = () => autoResizeText.resizeAllElements();

// Force resize all elements after a delay (useful for debugging)
window.forceResizeAll = () => {
    setTimeout(() => {
        console.log('🔄 Force resizing all text elements...');
        autoResizeText.resizeAllElements();
    }, 100);
};

console.log('🎯 Auto-Resize Text System initialized! Text will automatically fit containers.');
