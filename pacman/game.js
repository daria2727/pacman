const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = MAP[0].length * CELL_SIZE;
canvas.height = MAP.length * CELL_SIZE;

let currentMap;
let pacman;
let ghosts;
let score = 0;
let lives = 3;
let gameState = 'start'; // start, playing, gameover, win, dying
let dotsRemaining = 0;

// UI Elements
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const highscoreEl = document.getElementById('highscore');
const overlay = document.getElementById('message-overlay');
const msgTitle = document.getElementById('message-title');
const restartBtn = document.getElementById('restart-btn');

// Load high score
highscoreEl.innerText = localStorage.getItem('pacmanHigh') || 0;

function initGame() {
    // Deep copy the original map structure
    currentMap = MAP.map(row => [...row]);
    
    // Count dots to determine win condition
    dotsRemaining = 0;
    for(let r = 0; r < currentMap.length; r++) {
        for(let c = 0; c < currentMap[r].length; c++) {
            if(currentMap[r][c] === 0 || currentMap[r][c] === 2) dotsRemaining++;
        }
    }
    
    pacman = new Pacman(9, 15); // Start position based on map layout
    
    ghosts = [
        new Ghost(9, 7, 'red'),      // Outside ghost house
        new Ghost(9, 9, 'pink'),     // Inside ghost house center
        new Ghost(8, 9, 'cyan'),     // Inside ghost house left
        new Ghost(10, 9, 'orange')   // Inside ghost house right
    ];
    
    score = 0;
    lives = 3;
    updateUI();
    
    gameState = 'playing';
    overlay.classList.add('hidden');
    requestAnimationFrame(loop);
}

function updateUI() {
    scoreEl.innerText = score;
    livesEl.innerText = '❤️'.repeat(Math.max(0, lives));
    
    const high = localStorage.getItem('pacmanHigh') || 0;
    if (score > high) {
        localStorage.setItem('pacmanHigh', score);
        highscoreEl.innerText = score;
    }
}

// Input Handling
window.addEventListener('keydown', e => {
    // Prevent default scrolling behavior for game keys
    if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key)) {
        e.preventDefault();
    }
    
    if (gameState !== 'playing') return;

    if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') { pacman.nextVx = 0; pacman.nextVy = -1; }
    if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') { pacman.nextVx = 0; pacman.nextVy = 1; }
    if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') { pacman.nextVx = -1; pacman.nextVy = 0; }
    if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') { pacman.nextVx = 1; pacman.nextVy = 0; }
});

function eatDots() {
    const c = Math.floor(pacman.x / CELL_SIZE);
    const r = Math.floor(pacman.y / CELL_SIZE);
    
    // Bounds check to avoid errors during edge warping
    if (r >= 0 && r < currentMap.length && c >= 0 && c < currentMap[0].length) {
        if (currentMap[r][c] === 0) { // Small Dot
            currentMap[r][c] = 3; // Change to empty space
            score += 10;
            dotsRemaining--;
            playWakaSound();
            
        } else if (currentMap[r][c] === 2) { // Power Pellet
            currentMap[r][c] = 3;
            score += 50;
            dotsRemaining--;
            
            // Scare the ghosts
            ghosts.forEach(g => {
                if (g.state !== 'eaten') {
                    g.state = 'scared';
                    g.scaredTimer = 600; // ~10 seconds at 60fps
                    // Reverse ghost direction immediately when scared
                    g.vx *= -1;
                    g.vy *= -1;
                }
            });
            playPowerSound();
        }
        updateUI();
    }
}

function checkCollisions() {
    for (let g of ghosts) {
        const dist = Math.hypot(pacman.x - g.x, pacman.y - g.y);
        
        // If colliding (distance less than cell radius)
        if (dist < CELL_SIZE - 4) {
            if (g.state === 'scared') {
                // Eat ghost
                g.state = 'eaten';
                score += 200;
                playEatGhostSound();
                updateUI();
            } else if (g.state === 'chase') {
                // Ghost eats Pac-Man
                die();
                return;
            }
        }
    }
}

function die() {
    playDeathSound();
    lives--;
    updateUI();
    gameState = 'dying';
    
    if (lives <= 0) {
        // Full Game Over
        setTimeout(() => {
            gameState = 'gameover';
            msgTitle.innerText = 'GAME OVER';
            overlay.classList.remove('hidden');
        }, 1000);
    } else {
        setTimeout(() => {
            pacman = new Pacman(9, 15);
            ghosts = [
                new Ghost(9, 7, 'red'),
                new Ghost(9, 9, 'pink'),
                new Ghost(8, 9, 'cyan'),
                new Ghost(10, 9, 'orange')
            ];
            gameState = 'playing';
            requestAnimationFrame(loop);
        }, 1500);
    }
}

function loop() {
    if (gameState !== 'playing') return;

    // Update Logic
    pacman.update();
    eatDots();
    ghosts.forEach(g => g.update(pacman));
    checkCollisions();

    // Check Win Condition
    if (dotsRemaining <= 0) {
        gameState = 'win';
        msgTitle.innerText = 'YOU WIN!';
        overlay.classList.remove('hidden');
        return;
    }

    // Render Graphics
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear canvas
    drawMap(ctx, currentMap); // Draw static map and dots
    pacman.draw(ctx); // Draw player
    ghosts.forEach(g => g.draw(ctx)); // Draw ghosts

    // Recursive call
    requestAnimationFrame(loop);
}

// UI Event Listeners
restartBtn.addEventListener('click', () => {
    initAudio();
    initGame();
});

// Initialize audio context on first user interaction to bypass autoplay restrictions
window.addEventListener('click', initAudio, {once: true});
window.addEventListener('keydown', initAudio, {once: true});

// Initial draw before the game starts
drawMap(ctx, MAP);
