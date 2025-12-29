// ============================================
// Dynamic Prize Spin Wheel - Renderer
// Game Logic & Wheel Animation
// ============================================

class SpinWheel {
    constructor() {
        // Canvas setup
        this.canvas = document.getElementById('wheelCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // DOM Elements
        this.participantsInput = document.getElementById('participantsInput');
        this.prizesInput = document.getElementById('prizesInput');
        this.spinBtn = document.getElementById('spinBtn');
        this.participantCountEl = document.getElementById('participantCount');
        this.prizeCountEl = document.getElementById('prizeCount');
        this.winnerModal = document.getElementById('winnerModal');
        this.winnerNameEl = document.getElementById('winnerName');
        this.winnerPrizeEl = document.getElementById('winnerPrize');
        this.closeModalBtn = document.getElementById('closeModalBtn');
        this.confettiContainer = document.getElementById('confettiContainer');
        
        // State
        this.isSpinning = false;
        this.currentRotation = 0;
        this.participants = [];
        this.prizes = [];
        
        // Wheel colors - pastel palette
        this.colors = [
            '#FFB5E8', // Pink
            '#DCD3FF', // Purple
            '#A0E7E5', // Blue
            '#FFEB99', // Yellow
            '#FFCAB1', // Orange
            '#B5FFB8', // Green
            '#FF9AA2', // Coral
            '#C7CEEA', // Lavender
            '#B5DEFF', // Light Blue
            '#FFC8A2', // Peach
            '#E0BBE4', // Mauve
            '#957DAD'  // Deep Purple
        ];
        
        // Audio - generate synthetic sounds
        this.setupAudio();
        
        // Initialize
        this.init();
    }
    
    setupAudio() {
        // Create AudioContext for generating sounds
        this.audioContext = null;
        
        // Initialize audio on first user interaction
        document.addEventListener('click', () => {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }
        }, { once: true });
    }
    
    playTickSound() {
        if (!this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.value = 800 + Math.random() * 400;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.05);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.05);
    }
    
    playWinSound() {
        if (!this.audioContext) return;
        
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        
        notes.forEach((freq, index) => {
            setTimeout(() => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                oscillator.frequency.value = freq;
                oscillator.type = 'sine';
                
                gainNode.gain.setValueAtTime(0.4, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.4);
                
                oscillator.start(this.audioContext.currentTime);
                oscillator.stop(this.audioContext.currentTime + 0.4);
            }, index * 150);
        });
    }
    
    init() {
        // Event listeners
        this.participantsInput.addEventListener('input', () => this.updateLists());
        this.prizesInput.addEventListener('input', () => this.updateLists());
        this.spinBtn.addEventListener('click', () => this.spin());
        this.closeModalBtn.addEventListener('click', () => this.closeModal());
        
        // Initial draw
        this.drawWheel();
        this.updateCounts();
        
        // Add some sample data
        this.participantsInput.value = 'Alice\nBob\nCharlie\nDiana\nEdward\nFiona\nGeorge\nHannah';
        this.prizesInput.value = '$100 Gift Card\nFree Vacation\nNew iPhone\nMystery Box\nFree Dinner\nMovie Tickets\nSpa Day\nGadget Bundle';
        this.updateLists();
    }
    
    updateLists() {
        this.participants = this.parseTextarea(this.participantsInput.value);
        this.prizes = this.parseTextarea(this.prizesInput.value);
        this.updateCounts();
        this.drawWheel();
    }
    
    parseTextarea(text) {
        return text
            .split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0);
    }
    
    updateCounts() {
        this.participantCountEl.textContent = this.participants.length;
        this.prizeCountEl.textContent = this.prizes.length;
    }
    
    drawWheel() {
        const ctx = this.ctx;
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const radius = Math.min(centerX, centerY) - 10;
        
        // Clear canvas
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Get items for wheel (use participants or default segments)
        const items = this.participants.length > 0 
            ? this.participants 
            : ['Add', 'Participants', 'To', 'Start', 'The', 'Game!'];
        
        const segmentCount = items.length;
        const segmentAngle = (2 * Math.PI) / segmentCount;
        
        // Draw segments
        items.forEach((item, i) => {
            const startAngle = this.currentRotation + (i * segmentAngle) - Math.PI / 2;
            const endAngle = startAngle + segmentAngle;
            
            // Draw segment
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, startAngle, endAngle);
            ctx.closePath();
            
            // Gradient fill
            const gradient = ctx.createRadialGradient(
                centerX, centerY, 0,
                centerX, centerY, radius
            );
            const color = this.colors[i % this.colors.length];
            gradient.addColorStop(0, this.lightenColor(color, 30));
            gradient.addColorStop(1, color);
            
            ctx.fillStyle = gradient;
            ctx.fill();
            
            // Segment border
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.lineWidth = 2;
            ctx.stroke();
            
            // Draw text
            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.rotate(startAngle + segmentAngle / 2);
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#1a1a2e';
            ctx.font = 'bold 14px Segoe UI';
            
            // Truncate long text
            let displayText = item;
            if (displayText.length > 12) {
                displayText = displayText.substring(0, 10) + '...';
            }
            
            ctx.fillText(displayText, radius - 20, 0);
            ctx.restore();
        });
        
        // Draw outer ring decoration
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius + 5, 0, 2 * Math.PI);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 10;
        ctx.stroke();
        
        // Draw dots around the wheel
        const dotCount = 24;
        for (let i = 0; i < dotCount; i++) {
            const angle = (i / dotCount) * 2 * Math.PI;
            const dotX = centerX + (radius + 5) * Math.cos(angle);
            const dotY = centerY + (radius + 5) * Math.sin(angle);
            
            ctx.beginPath();
            ctx.arc(dotX, dotY, 4, 0, 2 * Math.PI);
            ctx.fillStyle = i % 2 === 0 ? '#FFB5E8' : '#FFEB99';
            ctx.fill();
        }
    }
    
    lightenColor(color, percent) {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;
        
        return '#' + (
            0x1000000 +
            (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
            (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
            (B < 255 ? (B < 1 ? 0 : B) : 255)
        ).toString(16).slice(1);
    }
    
    spin() {
        // Validation
        if (this.participants.length === 0) {
            this.showError('Please add some participants!');
            return;
        }
        
        if (this.prizes.length === 0) {
            this.showError('Please add some prizes!');
            return;
        }
        
        if (this.isSpinning) return;
        
        this.isSpinning = true;
        this.spinBtn.disabled = true;
        document.body.classList.add('spinning');
        
        // Random selections
        const participantIndex = Math.floor(Math.random() * this.participants.length);
        const prizeIndex = Math.floor(Math.random() * this.prizes.length);
        
        const selectedParticipant = this.participants[participantIndex];
        const selectedPrize = this.prizes[prizeIndex];
        
        // Calculate target rotation
        const segmentAngle = (2 * Math.PI) / this.participants.length;
        const targetSegmentAngle = participantIndex * segmentAngle;
        
        // Spin multiple full rotations plus landing on the selected segment
        const fullRotations = 5 + Math.floor(Math.random() * 3); // 5-7 full rotations
        const targetRotation = fullRotations * 2 * Math.PI + (2 * Math.PI - targetSegmentAngle);
        
        // Animation parameters
        const duration = 5000 + Math.random() * 2000; // 5-7 seconds
        const startTime = performance.now();
        const startRotation = this.currentRotation;
        
        // Tick sound tracking
        let lastTickSegment = -1;
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function - ease out cubic for realistic deceleration
            const easeOut = 1 - Math.pow(1 - progress, 3);
            
            // Update rotation
            this.currentRotation = startRotation + targetRotation * easeOut;
            
            // Play tick sound when passing segments
            const currentSegment = Math.floor(
                (this.currentRotation % (2 * Math.PI)) / segmentAngle
            );
            
            if (currentSegment !== lastTickSegment && progress < 0.95) {
                this.playTickSound();
                lastTickSegment = currentSegment;
            }
            
            // Redraw wheel
            this.drawWheel();
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                // Spin complete
                this.isSpinning = false;
                this.spinBtn.disabled = false;
                document.body.classList.remove('spinning');
                
                // Remove participant and prize from arrays
                this.participants.splice(participantIndex, 1);
                this.prizes.splice(prizeIndex, 1);
                
                // Update textareas with remaining items
                this.participantsInput.value = this.participants.join('\n');
                this.prizesInput.value = this.prizes.join('\n');
                this.updateCounts();
                this.drawWheel();
                
                // Show winner modal
                this.playWinSound();
                this.showWinner(selectedParticipant, selectedPrize);
            }
        };
        
        requestAnimationFrame(animate);
    }
    
    showError(message) {
        // Create temporary error notification
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(135deg, #FF6B6B, #FF8E8E);
            color: white;
            padding: 16px 32px;
            border-radius: 12px;
            font-weight: 600;
            z-index: 2000;
            animation: slideDown 0.3s ease;
            box-shadow: 0 8px 30px rgba(255, 107, 107, 0.4);
        `;
        notification.textContent = message;
        
        // Add animation keyframe
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideDown {
                from { transform: translateX(-50%) translateY(-100%); opacity: 0; }
                to { transform: translateX(-50%) translateY(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transition = 'opacity 0.3s';
            setTimeout(() => notification.remove(), 300);
        }, 2500);
    }
    
    showWinner(participant, prize) {
        this.winnerNameEl.textContent = participant;
        this.winnerPrizeEl.textContent = prize;
        this.winnerModal.classList.add('active');
        
        // Create confetti
        this.createConfetti();
    }
    
    createConfetti() {
        this.confettiContainer.innerHTML = '';
        
        const colors = ['#FFB5E8', '#DCD3FF', '#A0E7E5', '#FFEB99', '#FFCAB1', '#B5FFB8', '#FF9AA2'];
        const shapes = ['square', 'circle'];
        
        for (let i = 0; i < 100; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            
            const color = colors[Math.floor(Math.random() * colors.length)];
            const shape = shapes[Math.floor(Math.random() * shapes.length)];
            const size = 5 + Math.random() * 10;
            const left = Math.random() * 100;
            const delay = Math.random() * 2;
            const duration = 2 + Math.random() * 2;
            
            confetti.style.cssText = `
                left: ${left}%;
                width: ${size}px;
                height: ${size}px;
                background: ${color};
                border-radius: ${shape === 'circle' ? '50%' : '2px'};
                animation-delay: ${delay}s;
                animation-duration: ${duration}s;
            `;
            
            this.confettiContainer.appendChild(confetti);
        }
    }
    
    closeModal() {
        this.winnerModal.classList.remove('active');
        this.confettiContainer.innerHTML = '';
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.spinWheel = new SpinWheel();
});
