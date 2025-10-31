// Recall Rush Game Logic
class RecallRush {
    constructor() {
        this.gameState = 'level-selection'; // level-selection, playing, result
        this.currentLevel = 1;
        this.gridSize = 5;
        this.totalPairs = 12;
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moveCount = 0;
        this.startTime = 0;
        this.gameTime = 0;
        this.timer = null;
        this.scores = JSON.parse(localStorage.getItem('recallRushScores')) || {};
        
        this.init();
    }
    
    init() {
        this.updateStats();
        this.showScreen('level-screen');
    }
    
    showScreen(screenId) {
        // Hide all screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        // Show target screen
        document.getElementById(screenId).classList.add('active');
    }
    
    startGame(level) {
        this.currentLevel = level;
        this.gridSize = 4 + level; // 5x5, 6x6, 7x7, 8x8, 9x9
        this.totalPairs = Math.floor((this.gridSize * this.gridSize) / 2);
        
        this.resetGameState();
        this.generateCards();
        this.renderCards();
        this.startTimer();
        
        this.gameState = 'playing';
        this.showScreen('game-screen');
    }
    
    resetGameState() {
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moveCount = 0;
        this.startTime = Date.now();
        this.gameTime = 0;
        
        if (this.timer) {
            clearInterval(this.timer);
        }
    }
    
    generateCards() {
        // Create pairs of cards
        const symbols = ['🎯', '🎨', '🎪', '🎭', '🎸', '🎺', '🎻', '🎤', '🎧', '🎮', 
                        '🎲', '🎳', '🎯', '🎨', '🎪', '🎭', '🎸', '🎺', '🎻', '🎤'];
        
        // Generate pairs
        const pairs = [];
        for (let i = 0; i < this.totalPairs; i++) {
            const symbol = symbols[i % symbols.length];
            pairs.push(symbol, symbol);
        }
        
        // Shuffle the pairs
        this.cards = this.shuffleArray(pairs);
    }
    
    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
    
    renderCards() {
        const container = document.getElementById('cards-container');
        container.innerHTML = '';
        container.className = `cards-container level-${this.currentLevel}`;
        
        // Update game stats
        document.getElementById('current-level').textContent = this.currentLevel;
        document.getElementById('move-count').textContent = this.moveCount;
        document.getElementById('pairs-found').textContent = this.matchedPairs;
        
        // Create cards
        this.cards.forEach((symbol, index) => {
            const card = document.createElement('div');
            card.className = 'memory-card';
            card.dataset.index = index;
            card.dataset.symbol = symbol;
            card.innerHTML = '?';
            
            card.addEventListener('click', () => this.flipCard(index));
            
            container.appendChild(card);
        });
    }
    
    flipCard(index) {
        if (this.gameState !== 'playing') return;
        
        const card = document.querySelector(`[data-index="${index}"]`);
        if (!card || card.classList.contains('flipped') || card.classList.contains('matched')) {
            return;
        }
        
        // Don't allow flipping more than 2 cards at once
        if (this.flippedCards.length >= 2) return;
        
        // Flip the card
        card.classList.add('flipped');
        card.textContent = card.dataset.symbol;
        this.flippedCards.push(index);
        
        // Check for match when 2 cards are flipped
        if (this.flippedCards.length === 2) {
            this.moveCount++;
            document.getElementById('move-count').textContent = this.moveCount;
            
            setTimeout(() => {
                this.checkMatch();
            }, 1000);
        }
    }
    
    checkMatch() {
        const [index1, index2] = this.flippedCards;
        const card1 = document.querySelector(`[data-index="${index1}"]`);
        const card2 = document.querySelector(`[data-index="${index2}"]`);
        
        if (card1.dataset.symbol === card2.dataset.symbol) {
            // Match found
            card1.classList.add('matched');
            card2.classList.add('matched');
            this.matchedPairs++;
            
            document.getElementById('pairs-found').textContent = this.matchedPairs;
            
            // Check if game is complete
            if (this.matchedPairs === this.totalPairs) {
                this.completeGame();
            }
        } else {
            // No match
            card1.classList.add('wrong');
            card2.classList.add('wrong');
            
            setTimeout(() => {
                card1.classList.remove('flipped', 'wrong');
                card2.classList.remove('flipped', 'wrong');
                card1.textContent = '?';
                card2.textContent = '?';
            }, 1000);
        }
        
        this.flippedCards = [];
    }
    
    startTimer() {
        this.startTime = Date.now();
        this.timer = setInterval(() => {
            this.gameTime = Date.now() - this.startTime;
            const minutes = Math.floor(this.gameTime / 60000);
            const seconds = Math.floor((this.gameTime % 60000) / 1000);
            document.getElementById('timer').textContent = 
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }
    
    completeGame() {
        this.gameState = 'result';
        clearInterval(this.timer);
        
        // Calculate score (lower is better)
        const timeScore = Math.floor(this.gameTime / 1000);
        const moveScore = this.moveCount;
        const totalScore = timeScore + moveScore;
        
        // Save score
        this.saveScore(totalScore);
        
        // Show result
        this.showResult(timeScore, moveScore, totalScore);
    }
    
    saveScore(score) {
        const levelKey = `level${this.currentLevel}`;
        if (!this.scores[levelKey]) {
            this.scores[levelKey] = [];
        }
        
        this.scores[levelKey].push({
            score: score,
            time: this.gameTime,
            moves: this.moveCount,
            timestamp: Date.now()
        });
        
        // Keep only last 10 scores per level
        if (this.scores[levelKey].length > 10) {
            this.scores[levelKey] = this.scores[levelKey].slice(-10);
        }
        
        localStorage.setItem('recallRushScores', JSON.stringify(this.scores));
        this.updateStats();
    }
    
    showResult(timeScore, moveScore, totalScore) {
        const minutes = Math.floor(this.gameTime / 60000);
        const seconds = Math.floor((this.gameTime % 60000) / 1000);
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        document.getElementById('result-level').textContent = this.currentLevel;
        document.getElementById('result-time').textContent = timeString;
        document.getElementById('result-moves').textContent = this.moveCount;
        document.getElementById('result-score').textContent = totalScore;
        
        // Result message based on performance
        let message = '';
        if (totalScore < 30) {
            message = '🚀 Incredible! Perfect memory!';
        } else if (totalScore < 50) {
            message = '⚡ Excellent! Great job!';
        } else if (totalScore < 80) {
            message = '👍 Good work! Well done!';
        } else if (totalScore < 120) {
            message = '😊 Nice try! Keep practicing!';
        } else {
            message = '🐌 Keep trying! You can do better!';
        }
        
        document.getElementById('result-message').textContent = message;
        
        // Show/hide next level button
        const nextButton = document.querySelector('.next-button');
        if (this.currentLevel < 5) {
            nextButton.style.display = 'block';
        } else {
            nextButton.style.display = 'none';
        }
        
        this.showScreen('result-screen');
    }
    
    updateStats() {
        const bestScoreElement = document.getElementById('best-score');
        const avgScoreElement = document.getElementById('avg-score');
        
        // Calculate overall best and average scores
        let allScores = [];
        Object.values(this.scores).forEach(levelScores => {
            allScores = allScores.concat(levelScores.map(s => s.score));
        });
        
        if (allScores.length === 0) {
            bestScoreElement.textContent = '--';
            avgScoreElement.textContent = '--';
            return;
        }
        
        const bestScore = Math.min(...allScores);
        const avgScore = Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length);
        
        bestScoreElement.textContent = bestScore;
        avgScoreElement.textContent = avgScore;
    }
    
    resetGame() {
        this.startGame(this.currentLevel);
    }
    
    nextLevel() {
        if (this.currentLevel < 5) {
            this.startGame(this.currentLevel + 1);
        }
    }
    
    showLevelSelection() {
        this.gameState = 'level-selection';
        this.showScreen('level-screen');
    }
}

// Global functions for HTML onclick events
let game;

function goBack() {
    window.location.href = '../../index.html';
}

function startGame(level) {
    if (!game) {
        game = new RecallRush();
    }
    game.startGame(level);
}

function resetGame() {
    if (game) {
        game.resetGame();
    }
}

function nextLevel() {
    if (game) {
        game.nextLevel();
    }
}

function showLevelSelection() {
    if (game) {
        game.showLevelSelection();
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', function() {
    game = new RecallRush();
    
    // Add keyboard support
    document.addEventListener('keydown', function(event) {
        if (event.code === 'Escape' && game.gameState === 'playing') {
            game.showLevelSelection();
        }
    });
});

