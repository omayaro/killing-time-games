// Reflex Arena Game Logic
class ReflexArena {
    constructor() {
        this.gameState = 'start'; // start, waiting, ready, result
        this.startTime = 0;
        this.reactionTime = 0;
        this.times = JSON.parse(localStorage.getItem('reflexArenaTimes')) || [];
        this.waitingTimeout = null;
        this.readyTimeout = null;
        
        this.init();
    }
    
    init() {
        this.updateStats();
        this.showScreen('start-screen');
    }
    
    showScreen(screenId) {
        // Hide all screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        // Show target screen
        document.getElementById(screenId).classList.add('active');
    }
    
    startGame() {
        this.gameState = 'waiting';
        this.showScreen('waiting-screen');
        
        // Random wait time between 1-4 seconds
        const waitTime = Math.random() * 3000 + 1000;
        
        this.waitingTimeout = setTimeout(() => {
            this.showReadyScreen();
        }, waitTime);
    }
    
    showReadyScreen() {
        this.gameState = 'ready';
        this.showScreen('game-screen');
        
        const clickArea = document.getElementById('click-area');
        const clickText = clickArea.querySelector('.click-text');
        
        clickArea.className = 'click-area ready';
        clickText.textContent = 'Click Now!';
        
        // Start timing
        this.startTime = performance.now();
        
        // Auto-fail after 5 seconds
        this.readyTimeout = setTimeout(() => {
            this.handleTimeout();
        }, 5000);
    }
    
    handleClick() {
        if (this.gameState !== 'ready') return;
        
        // Clear timeout
        if (this.readyTimeout) {
            clearTimeout(this.readyTimeout);
        }
        
        // Calculate reaction time
        this.reactionTime = performance.now() - this.startTime;
        
        // Add visual feedback
        const clickArea = document.getElementById('click-area');
        clickArea.className = 'click-area clicked';
        
        // Show result after short delay
        setTimeout(() => {
            this.showResult();
        }, 500);
    }
    
    handleTimeout() {
        this.reactionTime = 5000; // 5 seconds as timeout
        this.showResult();
    }
    
    showResult() {
        this.gameState = 'result';
        
        // Add to times array
        this.times.push(this.reactionTime);
        
        // Keep only last 10 results
        if (this.times.length > 10) {
            this.times = this.times.slice(-10);
        }
        
        // Save to localStorage
        localStorage.setItem('reflexArenaTimes', JSON.stringify(this.times));
        
        // Update result display
        this.updateResultDisplay();
        this.updateStats();
        
        this.showScreen('result-screen');
    }
    
    updateResultDisplay() {
        const resultTime = document.getElementById('result-time');
        const currentTime = document.getElementById('current-time');
        const bestTimeResult = document.getElementById('best-time-result');
        const avgTimeResult = document.getElementById('avg-time-result');
        const resultMessage = document.getElementById('result-message');
        
        const timeInSeconds = (this.reactionTime / 1000).toFixed(3);
        
        resultTime.textContent = timeInSeconds + 's';
        currentTime.textContent = timeInSeconds + 's';
        
        // Best time
        const bestTime = Math.min(...this.times);
        bestTimeResult.textContent = (bestTime / 1000).toFixed(3) + 's';
        
        // Average time
        const avgTime = this.times.reduce((a, b) => a + b, 0) / this.times.length;
        avgTimeResult.textContent = (avgTime / 1000).toFixed(3) + 's';
        
        // Result message
        if (this.reactionTime < 200) {
            resultMessage.textContent = '🚀 Incredibly fast!';
        } else if (this.reactionTime < 300) {
            resultMessage.textContent = '⚡ Really good reaction!';
        } else if (this.reactionTime < 500) {
            resultMessage.textContent = '👍 Good reaction!';
        } else if (this.reactionTime < 1000) {
            resultMessage.textContent = '😊 Average reaction';
        } else {
            resultMessage.textContent = '🐌 Try to be faster!';
        }
    }
    
    updateStats() {
        const bestTimeElement = document.getElementById('best-time');
        const avgTimeElement = document.getElementById('avg-time');
        
        if (this.times.length === 0) {
            bestTimeElement.textContent = '--';
            avgTimeElement.textContent = '--';
            return;
        }
        
        const bestTime = Math.min(...this.times);
        const avgTime = this.times.reduce((a, b) => a + b, 0) / this.times.length;
        
        bestTimeElement.textContent = (bestTime / 1000).toFixed(3) + 's';
        avgTimeElement.textContent = (avgTime / 1000).toFixed(3) + 's';
    }
    
    resetGame() {
        this.gameState = 'start';
        this.startTime = 0;
        this.reactionTime = 0;
        
        if (this.waitingTimeout) {
            clearTimeout(this.waitingTimeout);
        }
        if (this.readyTimeout) {
            clearTimeout(this.readyTimeout);
        }
        
        this.showScreen('start-screen');
    }
}

// Global functions for HTML onclick events
let game;

function goBack() {
    window.location.href = '../../index.html';
}

function startGame() {
    if (!game) {
        game = new ReflexArena();
    }
    game.startGame();
}

function handleClick() {
    if (game) {
        game.handleClick();
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', function() {
    game = new ReflexArena();
    
    // Add keyboard support
    document.addEventListener('keydown', function(event) {
        if (event.code === 'Space' && game.gameState === 'ready') {
            event.preventDefault();
            game.handleClick();
        }
    });
    
    // Add touch support for mobile
    const clickArea = document.getElementById('click-area');
    if (clickArea) {
        clickArea.addEventListener('touchstart', function(event) {
            event.preventDefault();
            if (game.gameState === 'ready') {
                game.handleClick();
            }
        });
    }
});
