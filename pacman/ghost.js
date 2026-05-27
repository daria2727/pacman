class Ghost {
    constructor(c, r, color) {
        this.startX = c * CELL_SIZE + CELL_SIZE / 2;
        this.startY = r * CELL_SIZE + CELL_SIZE / 2;
        this.x = this.startX;
        this.y = this.startY;
        this.color = color;
        
        // Initial movement
        this.vx = 0;
        this.vy = -1; // Move up out of the box initially
        
        this.speed = 1.7;
        this.state = 'chase'; // 'chase', 'scared', 'eaten'
        this.scaredTimer = 0;
        
        // Tracking if the ghost is currently inside the ghost house
        this.inHouse = r >= 9;
    }

    update(pacman) {
        // Check if escaped the house
        if (this.y < 8 * CELL_SIZE) this.inHouse = false;

        // State logic
        if (this.state === 'scared') {
            this.speed = 1.0;
            this.scaredTimer--;
            if (this.scaredTimer <= 0) {
                this.state = 'chase';
                this.speed = 1.7;
            }
        } else if (this.state === 'eaten') {
            this.speed = 4;
            const dx = this.startX - this.x;
            const dy = this.startY - this.y;
            // Reached home
            if (Math.abs(dx) < 4 && Math.abs(dy) < 4) {
                this.x = this.startX;
                this.y = this.startY;
                this.state = 'chase';
                this.speed = 1.7;
                this.inHouse = true;
                this.vx = 0;
                this.vy = -1;
            }
        }

        // Grid intersection AI logic
        const cx = Math.floor(this.x / CELL_SIZE) * CELL_SIZE + CELL_SIZE / 2;
        const cy = Math.floor(this.y / CELL_SIZE) * CELL_SIZE + CELL_SIZE / 2;
        const dist = Math.abs(this.x - cx) + Math.abs(this.y - cy);

        // Make decision at grid centers or IF THE GHOST IS CURRENTLY STANDING STILL
        if (dist < this.speed || (this.vx === 0 && this.vy === 0)) {
            const options = [];
            const dirs = [{x:1,y:0}, {x:-1,y:0}, {x:0,y:1}, {x:0,y:-1}];
            
            for (let d of dirs) {
                // Prevent reversing direction natively
                if (d.x === -this.vx && d.y === -this.vy && (this.vx !== 0 || this.vy !== 0)) {
                    continue;
                }
                const nextC = Math.floor(this.x / CELL_SIZE) + d.x;
                const nextR = Math.floor(this.y / CELL_SIZE) + d.y;
                
                if (!isWallForGhost(nextC, nextR, this)) {
                    options.push(d);
                }
            }

            if (options.length > 0) {
                let chosenDir = options[0];
                
                // Targeted chasing logic
                if (this.state === 'chase' && !this.inHouse) {
                    let targetX = pacman.x;
                    let targetY = pacman.y;
                    
                    // Different Ghost AI personalities
                    if (this.color === 'red') {
                        // Blinky: Directly targets Pac-Man
                    } else if (this.color === 'pink') {
                        // Pinky: Targets 4 tiles ahead of Pac-Man
                        targetX += pacman.vx * 4 * CELL_SIZE;
                        targetY += pacman.vy * 4 * CELL_SIZE;
                    } else if (this.color === 'cyan') {
                        // Inky: Targets 2 tiles ahead of Pac-Man (simplified)
                        targetX += pacman.vx * 2 * CELL_SIZE;
                        targetY += pacman.vy * 2 * CELL_SIZE;
                    } else if (this.color === 'orange') {
                        // Clyde: Chases if far, roams to corner if close
                        if (Math.hypot(this.x - pacman.x, this.y - pacman.y) < 8 * CELL_SIZE) {
                            targetX = 0;
                            targetY = MAP.length * CELL_SIZE;
                        }
                    }
                    
                    let minDist = Infinity;
                    for (let d of options) {
                        const tx = cx + d.x * CELL_SIZE;
                        const ty = cy + d.y * CELL_SIZE;
                        const d2 = Math.hypot(targetX - tx, targetY - ty);
                        if (d2 < minDist) {
                            minDist = d2;
                            chosenDir = d;
                        }
                    }
                } else if (this.state === 'chase' && this.inHouse) {
                    // While in house, try to reach the door at (9, 8)
                    const targetX = 9 * CELL_SIZE + CELL_SIZE / 2;
                    const targetY = 8 * CELL_SIZE + CELL_SIZE / 2;
                    let minDist = Infinity;
                    for (let d of options) {
                        const tx = cx + d.x * CELL_SIZE;
                        const ty = cy + d.y * CELL_SIZE;
                        const d2 = Math.hypot(targetX - tx, targetY - ty);
                        if (d2 < minDist) {
                            minDist = d2;
                            chosenDir = d;
                        }
                    }
                } else if (this.state === 'eaten') {
                    // Head directly back to ghost house
                    let minDist = Infinity;
                    for (let d of options) {
                        const targetX = cx + d.x * CELL_SIZE;
                        const targetY = cy + d.y * CELL_SIZE;
                        const d2 = Math.hypot(this.startX - targetX, this.startY - targetY);
                        if (d2 < minDist) {
                            minDist = d2;
                            chosenDir = d;
                        }
                    }
                } else {
                    // Random roaming if scared or inside house
                    chosenDir = options[Math.floor(Math.random() * options.length)];
                }
                
                // Snap and turn
                this.x = cx;
                this.y = cy;
                this.vx = chosenDir.x;
                this.vy = chosenDir.y;
            } else if (this.vx !== 0 || this.vy !== 0) {
                 // Dead end (only really happens inside ghost house), force reverse
                 this.x = cx;
                 this.y = cy;
                 this.vx *= -1;
                 this.vy *= -1;
            }
        }

        // Apply movement
        this.x += this.vx * this.speed;
        this.y += this.vy * this.speed;

        // Screen Edge Warp Logic
        const mapWidth = MAP[0].length * CELL_SIZE;
        if (this.x < -CELL_SIZE / 2) this.x = mapWidth + CELL_SIZE / 2;
        if (this.x > mapWidth + CELL_SIZE / 2) this.x = -CELL_SIZE / 2;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Determine ghost color based on state
        if (this.state === 'scared') {
            // Flash white when timer is running out
            if (this.scaredTimer < 120 && Math.floor(this.scaredTimer / 10) % 2 === 0) {
                ctx.fillStyle = '#ffffff';
            } else {
                ctx.fillStyle = '#0000ff';
            }
        } else if (this.state === 'eaten') {
            ctx.fillStyle = 'transparent';
        } else {
            ctx.fillStyle = this.color;
        }

        // Draw ghost body
        if (this.state !== 'eaten') {
            ctx.beginPath();
            ctx.arc(0, -2, CELL_SIZE/2 - 2, Math.PI, 0); // Head dome
            ctx.lineTo(CELL_SIZE/2 - 2, CELL_SIZE/2 - 2); // Right side
            
            // Wavy bottom skirt
            ctx.lineTo(CELL_SIZE/4, CELL_SIZE/2 - 6);
            ctx.lineTo(0, CELL_SIZE/2 - 2);
            ctx.lineTo(-CELL_SIZE/4, CELL_SIZE/2 - 6);
            ctx.lineTo(-CELL_SIZE/2 + 2, CELL_SIZE/2 - 2); // Left side
            
            ctx.fill();
        }

        // Draw eyes
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-4, -4, 3, 0, Math.PI*2);
        ctx.arc(4, -4, 3, 0, Math.PI*2);
        ctx.fill();

        // Draw pupils (looking in direction of travel)
        ctx.fillStyle = '#0000ff';
        if (this.state === 'eaten') ctx.fillStyle = '#ffffff';
        
        let eyeDx = this.vx * 1.5;
        let eyeDy = this.vy * 1.5;
        ctx.beginPath();
        ctx.arc(-4 + eyeDx, -4 + eyeDy, 1.5, 0, Math.PI*2);
        ctx.arc(4 + eyeDx, -4 + eyeDy, 1.5, 0, Math.PI*2);
        ctx.fill();

        ctx.restore();
    }
}