// Sound Manager for Chemiverse - Beautiful Audio Experience
class SoundManager {
    constructor() {
        this.enabled = true;
        this.volume = 0.7;
        this.sounds = new Map();
        this.audioContext = null;
        this.masterGain = null;
        
        this.initializeAudioContext();
        this.createSounds();
    }

    initializeAudioContext() {
        try {
            // Create Web Audio API context for better sound control
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.audioContext.createGain();
            this.masterGain.connect(this.audioContext.destination);
            this.masterGain.gain.value = this.volume;
        } catch (error) {
            console.warn('Web Audio API not supported, falling back to HTML5 audio');
        }
    }

    // Create synthesized sounds using Web Audio API
    createSounds() {
        // Success chimes - soft, pleasant tones
        this.sounds.set('success', () => this.createChime([523.25, 659.25, 783.99], 0.3, 0.8));
        this.sounds.set('discovery', () => this.createChime([523.25, 659.25, 783.99, 1046.50], 0.4, 1.2));
        this.sounds.set('rare_discovery', () => this.createChime([523.25, 659.25, 783.99, 1046.50, 1318.51], 0.5, 1.5));
        
        // Failure sounds - gentle, not harsh
        this.sounds.set('failure', () => this.createFizzle());
        this.sounds.set('error', () => this.createErrorTone());
        
        // Explosion sounds for chaotic reactions
        this.sounds.set('explosion', () => this.createExplosion());
        this.sounds.set('big_explosion', () => this.createBigExplosion());
        
        // UI sounds
        this.sounds.set('click', () => this.createClick());
        this.sounds.set('hover', () => this.createHover());
        this.sounds.set('level_up', () => this.createLevelUp());
        this.sounds.set('achievement', () => this.createAchievement());
        
        // Ambient sounds
        this.sounds.set('bubble', () => this.createBubble());
        this.sounds.set('sparkle', () => this.createSparkle());
        this.sounds.set('whoosh', () => this.createWhoosh());
    }

    // Create a pleasant chime sound
    createChime(frequencies, volume = 0.3, duration = 0.8) {
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;
        
        frequencies.forEach((freq, index) => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.masterGain);
            
            oscillator.frequency.setValueAtTime(freq, now);
            oscillator.type = 'sine';
            
            // Envelope for smooth attack and decay
            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(volume * (1 - index * 0.1), now + 0.1 + index * 0.1);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);
            
            oscillator.start(now + index * 0.1);
            oscillator.stop(now + duration);
        });
    }

    // Create a fizzle sound for failed reactions
    createFizzle() {
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        const filter = this.audioContext.createBiquadFilter();
        
        oscillator.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(200, now);
        oscillator.frequency.exponentialRampToValueAtTime(50, now + 0.5);
        
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1000, now);
        filter.frequency.exponentialRampToValueAtTime(100, now + 0.5);
        
        gainNode.gain.setValueAtTime(0.2, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        
        oscillator.start(now);
        oscillator.stop(now + 0.5);
    }

    // Create explosion sound
    createExplosion() {
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;
        
        // Create noise for explosion
        const bufferSize = this.audioContext.sampleRate * 0.3;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
        }
        
        const noise = this.audioContext.createBufferSource();
        const gainNode = this.audioContext.createGain();
        const filter = this.audioContext.createBiquadFilter();
        
        noise.buffer = buffer;
        noise.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(300, now);
        filter.Q.setValueAtTime(5, now);
        
        gainNode.gain.setValueAtTime(0.4, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        
        noise.start(now);
    }

    // Create level up sound
    createLevelUp() {
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;
        const frequencies = [261.63, 329.63, 392.00, 523.25, 659.25];
        
        frequencies.forEach((freq, index) => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.masterGain);
            
            oscillator.frequency.setValueAtTime(freq, now + index * 0.1);
            oscillator.type = 'triangle';
            
            gainNode.gain.setValueAtTime(0, now + index * 0.1);
            gainNode.gain.linearRampToValueAtTime(0.3, now + index * 0.1 + 0.05);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + index * 0.1 + 0.4);
            
            oscillator.start(now + index * 0.1);
            oscillator.stop(now + index * 0.1 + 0.4);
        });
    }

    // Create click sound
    createClick() {
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        oscillator.frequency.setValueAtTime(800, now);
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        
        oscillator.start(now);
        oscillator.stop(now + 0.1);
    }

    // Create hover sound
    createHover() {
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        oscillator.frequency.setValueAtTime(600, now);
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.05, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        
        oscillator.start(now);
        oscillator.stop(now + 0.05);
    }

    // Create bubble sound
    createBubble() {
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        oscillator.frequency.setValueAtTime(400 + Math.random() * 200, now);
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        
        oscillator.start(now);
        oscillator.stop(now + 0.2);
    }

    // Create sparkle sound
    createSparkle() {
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;
        
        for (let i = 0; i < 5; i++) {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.masterGain);
            
            oscillator.frequency.setValueAtTime(800 + Math.random() * 400, now + i * 0.05);
            oscillator.type = 'triangle';
            
            gainNode.gain.setValueAtTime(0.05, now + i * 0.05);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.1);
            
            oscillator.start(now + i * 0.05);
            oscillator.stop(now + i * 0.05 + 0.1);
        }
    }

    // Create whoosh sound
    createWhoosh() {
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        const filter = this.audioContext.createBiquadFilter();
        
        oscillator.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(100, now);
        oscillator.frequency.exponentialRampToValueAtTime(300, now + 0.3);
        
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(200, now);
        
        gainNode.gain.setValueAtTime(0.2, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        
        oscillator.start(now);
        oscillator.stop(now + 0.3);
    }

    // Create error tone
    createErrorTone() {
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        oscillator.frequency.setValueAtTime(150, now);
        oscillator.type = 'square';
        
        gainNode.gain.setValueAtTime(0.1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        
        oscillator.start(now);
        oscillator.stop(now + 0.2);
    }

    // Create big explosion
    createBigExplosion() {
        if (!this.audioContext) return;

        // Create multiple explosion layers
        this.createExplosion();
        
        setTimeout(() => {
            this.createExplosion();
        }, 100);
        
        setTimeout(() => {
            this.createExplosion();
        }, 200);
    }

    // Create achievement sound
    createAchievement() {
        if (!this.audioContext) return;

        // Play a triumphant chord progression
        const chords = [
            [261.63, 329.63, 392.00], // C major
            [293.66, 369.99, 440.00], // D major
            [329.63, 415.30, 493.88]  // E major
        ];
        
        const now = this.audioContext.currentTime;
        
        chords.forEach((chord, chordIndex) => {
            chord.forEach(freq => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(this.masterGain);
                
                oscillator.frequency.setValueAtTime(freq, now + chordIndex * 0.3);
                oscillator.type = 'triangle';
                
                gainNode.gain.setValueAtTime(0, now + chordIndex * 0.3);
                gainNode.gain.linearRampToValueAtTime(0.2, now + chordIndex * 0.3 + 0.05);
                gainNode.gain.exponentialRampToValueAtTime(0.001, now + chordIndex * 0.3 + 0.5);
                
                oscillator.start(now + chordIndex * 0.3);
                oscillator.stop(now + chordIndex * 0.3 + 0.5);
            });
        });
    }

    // Public methods
    play(soundName, options = {}) {
        if (!this.enabled) return;
        
        // Resume audio context if suspended (required by some browsers)
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
        
        const soundFunction = this.sounds.get(soundName);
        if (soundFunction) {
            soundFunction(options);
        } else {
            console.warn(`Sound '${soundName}' not found`);
        }
    }

    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        if (this.masterGain) {
            this.masterGain.gain.value = this.volume;
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }

    isEnabled() {
        return this.enabled;
    }

    // Play reaction sounds based on reaction type
    playReactionSound(reactionType, isNewDiscovery = false, isRare = false) {
        switch (reactionType) {
            case 'success':
                if (isNewDiscovery) {
                    if (isRare) {
                        this.play('rare_discovery');
                    } else {
                        this.play('discovery');
                    }
                } else {
                    this.play('success');
                }
                break;
            case 'failure':
                this.play('failure');
                break;
            case 'explosion':
                this.play('explosion');
                break;
            case 'big_explosion':
                this.play('big_explosion');
                break;
            default:
                this.play('click');
        }
    }

    // Play UI sounds
    playUISound(action) {
        switch (action) {
            case 'level_up':
                this.play('level_up');
                break;
            case 'achievement':
                this.play('achievement');
                break;
            case 'click':
                this.play('click');
                break;
            case 'hover':
                this.play('hover');
                break;
            case 'error':
                this.play('error');
                break;
            default:
                this.play('click');
        }
    }
}

// Create global sound manager instance
window.soundManager = new SoundManager();
