// Main JavaScript for game navigation
function loadGame(gameName) {
    switch(gameName) {
        case 'reflex-arena':
            window.location.href = 'games/reflex-arena/index.html';
            break;
        case 'recall-rush':
            window.location.href = 'games/recall-rush/index.html';
            break;
        default:
            console.log('Game not found:', gameName);
    }
}

// Add some interactive effects
document.addEventListener('DOMContentLoaded', function() {
    // Add hover effects to game cards
    const gameCards = document.querySelectorAll('.game-card:not(.coming-soon)');
    
    gameCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Add click animation
    gameCards.forEach(card => {
        card.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'translateY(-10px) scale(1.02)';
            }, 150);
        });
    });
});
