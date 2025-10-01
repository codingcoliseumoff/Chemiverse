// Mobile-specific enhancements for Chemlib
class MobileEnhancements {
    constructor() {
        this.isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
        this.isAndroid = /Android/.test(navigator.userAgent);
        this.isMobile = this.isIOS || this.isAndroid || window.innerWidth <= 768;
        
        this.initializeMobileFeatures();
    }

    initializeMobileFeatures() {
        console.log('Mobile enhancements initializing...', {
            isMobile: this.isMobile,
            isIOS: this.isIOS,
            isAndroid: this.isAndroid,
            screenWidth: window.innerWidth
        });

        if (!this.isMobile) {
            console.log('Not mobile device, skipping mobile features');
            return;
        }

        this.setupViewportHandling();
        this.setupOrientationHandling();
        this.setupMobileKeyboard();
        this.setupMobileScrolling();
        this.setupMobileNotifications();
        this.setupMobilePerformance();
        this.setupAccessibility();
        this.setupDeviceSpecificOptimizations();
    }

    setupViewportHandling() {
        // Handle viewport changes on mobile
        let viewportHeight = window.innerHeight;
        
        const updateViewport = () => {
            const currentHeight = window.innerHeight;
            const heightDifference = Math.abs(currentHeight - viewportHeight);
            
            // Detect keyboard open/close (significant height change)
            if (heightDifference > 150) {
                document.body.classList.toggle('keyboard-open', currentHeight < viewportHeight);
                viewportHeight = currentHeight;
            }
        };

        window.addEventListener('resize', updateViewport);
        window.addEventListener('orientationchange', () => {
            setTimeout(updateViewport, 500); // Delay for orientation change
        });
    }

    setupOrientationHandling() {
        const handleOrientationChange = () => {
            // Add orientation class to body
            const orientation = window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
            document.body.className = document.body.className.replace(/\b(portrait|landscape)\b/g, '');
            document.body.classList.add(orientation);
            
            // Refresh touch handlers after orientation change
            if (window.touchHandler) {
                setTimeout(() => {
                    window.touchHandler.updateTouchEvents();
                    window.touchHandler.refreshDropZones();
                }, 300);
            }
            
            // Show orientation tip for better gameplay
            if (orientation === 'landscape' && window.innerWidth <= 768) {
                this.showMobileTip('Landscape mode detected! Drag and drop works great in this orientation.');
            }
        };

        window.addEventListener('orientationchange', handleOrientationChange);
        window.addEventListener('resize', handleOrientationChange);
        
        // Initial setup
        handleOrientationChange();
    }

    setupMobileKeyboard() {
        // Handle virtual keyboard on mobile
        const inputs = document.querySelectorAll('input, textarea');
        
        inputs.forEach(input => {
            input.addEventListener('focus', () => {
                // Scroll input into view when keyboard appears
                setTimeout(() => {
                    input.scrollIntoView({ 
                        behavior: 'smooth', 
                        block: 'center' 
                    });
                }, 300);
            });
            
            // Prevent zoom on input focus for iOS
            if (this.isIOS) {
                input.addEventListener('touchstart', () => {
                    input.style.fontSize = '16px';
                });
            }
        });
    }

    setupMobileScrolling() {
        // Improve scrolling performance on mobile
        const scrollableElements = document.querySelectorAll('.inventory-grid, .modal-content, .chemidex-grid');
        
        scrollableElements.forEach(element => {
            // Add momentum scrolling
            element.style.webkitOverflowScrolling = 'touch';
            element.style.overscrollBehavior = 'contain';
            
            // Prevent scroll bounce on iOS
            if (this.isIOS) {
                let startY = 0;
                
                element.addEventListener('touchstart', (e) => {
                    startY = e.touches[0].clientY;
                });
                
                element.addEventListener('touchmove', (e) => {
                    const currentY = e.touches[0].clientY;
                    const scrollTop = element.scrollTop;
                    const scrollHeight = element.scrollHeight;
                    const clientHeight = element.clientHeight;
                    
                    // Prevent overscroll
                    if ((scrollTop <= 0 && currentY > startY) || 
                        (scrollTop >= scrollHeight - clientHeight && currentY < startY)) {
                        e.preventDefault();
                    }
                });
            }
        });
    }

    setupMobileNotifications() {
        // Enhance notifications for mobile
        const originalShowNotification = window.uiController?.showNotification;
        
        if (originalShowNotification && window.uiController) {
            window.uiController.showNotification = (message, type = 'info', duration = 3000) => {
                // Call original method
                originalShowNotification.call(window.uiController, message, type, duration);
                
                // Add haptic feedback for mobile
                if (navigator.vibrate) {
                    const vibrationPattern = {
                        'success': [50, 50, 50],
                        'error': [100, 50, 100, 50, 100],
                        'warning': [75, 25, 75],
                        'info': [50]
                    };
                    
                    navigator.vibrate(vibrationPattern[type] || [50]);
                }
            };
        }
    }

    setupMobilePerformance() {
        // Optimize performance for mobile devices
        
        // Throttle resize events
        let resizeTimeout;
        const originalResize = window.onresize;
        
        window.onresize = () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                if (originalResize) originalResize();
            }, 100);
        };
        
        // Reduce animation complexity on low-end devices
        if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) {
            document.body.classList.add('low-performance');
        }
        
        // Pause animations when page is not visible
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                document.body.classList.add('paused');
            } else {
                document.body.classList.remove('paused');
            }
        });
    }

    setupAccessibility() {
        // Improve accessibility on mobile
        
        // Add skip link for screen readers
        const skipLink = document.createElement('a');
        skipLink.href = '#main-content';
        skipLink.textContent = 'Skip to main content';
        skipLink.className = 'skip-link';
        skipLink.style.cssText = `
            position: absolute;
            top: -40px;
            left: 6px;
            background: var(--primary);
            color: white;
            padding: 8px;
            text-decoration: none;
            border-radius: 4px;
            z-index: 10000;
            transition: top 0.3s;
        `;
        
        skipLink.addEventListener('focus', () => {
            skipLink.style.top = '6px';
        });
        
        skipLink.addEventListener('blur', () => {
            skipLink.style.top = '-40px';
        });
        
        document.body.insertBefore(skipLink, document.body.firstChild);
        
        // Add main content landmark
        const mainContent = document.querySelector('.lab-workspace');
        if (mainContent) {
            mainContent.id = 'main-content';
            mainContent.setAttribute('role', 'main');
        }
        
        // Improve button accessibility
        const buttons = document.querySelectorAll('button:not([aria-label]):not([title])');
        buttons.forEach(button => {
            if (button.textContent.trim()) {
                button.setAttribute('aria-label', button.textContent.trim());
            }
        });
        
        // Add live region for dynamic content
        const liveRegion = document.createElement('div');
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        liveRegion.className = 'sr-only';
        liveRegion.style.cssText = `
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            white-space: nowrap;
            border: 0;
        `;
        document.body.appendChild(liveRegion);
        
        // Announce important changes
        window.announceMobileChange = (message) => {
            liveRegion.textContent = message;
            setTimeout(() => {
                liveRegion.textContent = '';
            }, 1000);
        };
    }

    showMobileTip(message, duration = 4000) {
        // Show mobile-specific tips
        const tip = document.createElement('div');
        tip.className = 'mobile-tip';
        tip.textContent = message;
        tip.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 12px 16px;
            border-radius: 8px;
            font-size: 0.9rem;
            max-width: calc(100vw - 2rem);
            text-align: center;
            z-index: 10000;
            animation: slideUpFade 0.3s ease;
        `;
        
        document.body.appendChild(tip);
        
        setTimeout(() => {
            tip.style.animation = 'slideDownFade 0.3s ease forwards';
            setTimeout(() => tip.remove(), 300);
        }, duration);
    }

    // Public method to check if device is mobile
    static isMobileDevice() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || 
               window.innerWidth <= 768;
    }

    // Public method to get device info
    getDeviceInfo() {
        return {
            isMobile: this.isMobile,
            isIOS: this.isIOS,
            isAndroid: this.isAndroid,
            screenWidth: window.innerWidth,
            screenHeight: window.innerHeight,
            pixelRatio: window.devicePixelRatio || 1,
            orientation: window.innerHeight > window.innerWidth ? 'portrait' : 'landscape'
        };
    }


    setupDeviceSpecificOptimizations() {
        // Add device-specific CSS classes
        if (this.isIOS) {
            document.body.classList.add('ios');
        } else if (this.isAndroid) {
            document.body.classList.add('android');
        }

        // iOS-specific optimizations
        if (this.isIOS) {
            // Prevent zoom on double tap
            let lastTouchEnd = 0;
            document.addEventListener('touchend', (e) => {
                const now = (new Date()).getTime();
                if (now - lastTouchEnd <= 300) {
                    e.preventDefault();
                }
                lastTouchEnd = now;
            }, false);

            // Handle iOS safe areas
            if (window.CSS && CSS.supports('padding-top: env(safe-area-inset-top)')) {
                document.documentElement.style.setProperty('--safe-area-top', 'env(safe-area-inset-top)');
                document.documentElement.style.setProperty('--safe-area-bottom', 'env(safe-area-inset-bottom)');
            }
        }

        // Android-specific optimizations
        if (this.isAndroid) {
            // Optimize for Android's back button
            window.addEventListener('popstate', (e) => {
                const activeModal = document.querySelector('.modal-overlay.active, .mobile-menu-overlay.active');
                if (activeModal) {
                    e.preventDefault();
                    if (activeModal.classList.contains('mobile-menu-overlay')) {
                        this.closeMobileMenu();
                    } else {
                        const closeBtn = activeModal.querySelector('.close-btn');
                        if (closeBtn) closeBtn.click();
                    }
                }
            });
        }

        // Enhanced touch feedback for both platforms
        document.addEventListener('touchstart', (e) => {
            if (e.target.classList.contains('element-icon') || 
                e.target.classList.contains('mobile-menu-item')) {
                e.target.style.transform = 'scale(0.95)';
            }
        }, { passive: true });

        document.addEventListener('touchend', (e) => {
            if (e.target.classList.contains('element-icon') || 
                e.target.classList.contains('mobile-menu-item')) {
                setTimeout(() => {
                    e.target.style.transform = '';
                }, 100);
            }
        }, { passive: true });
    }
}

// Add mobile-specific CSS animations
const mobileStyles = document.createElement('style');
mobileStyles.textContent = `
    @keyframes slideUpFade {
        from {
            opacity: 0;
            transform: translateX(-50%) translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
        }
    }
    
    @keyframes slideDownFade {
        from {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
        }
        to {
            opacity: 0;
            transform: translateX(-50%) translateY(20px);
        }
    }
    
    /* Performance optimizations for low-end devices */
    .low-performance * {
        animation-duration: 0.2s !important;
        transition-duration: 0.2s !important;
    }
    
    .low-performance .touch-ghost {
        backdrop-filter: none !important;
        background: rgba(99, 102, 241, 0.3) !important;
    }
    
    /* Paused state styles */
    .paused * {
        animation-play-state: paused !important;
    }
    
    /* Keyboard open state */
    .keyboard-open .header {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        z-index: 1000;
    }
    
    .keyboard-open .lab-workspace {
        margin-top: 120px;
    }
`;

document.head.appendChild(mobileStyles);

// Initialize mobile enhancements
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing mobile enhancements...');
    window.mobileEnhancements = new MobileEnhancements();
});

// Also initialize if DOM is already loaded
if (document.readyState !== 'loading') {
    console.log('DOM already loaded, initializing mobile enhancements...');
    window.mobileEnhancements = new MobileEnhancements();
}
