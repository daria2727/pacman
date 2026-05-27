class Pacman {
    constructor(c, r) {
        this.x = c * CELL_SIZE + CELL_SIZE / 2;
        this.y = r * CELL_SIZE + CELL_SIZE / 2;
        this.vx = 0;
        this.vy = 0;
        this.nextVx = 0;
        this.nextVy = 0;
        this.speed = 2.5;
        this.radius = CELL_SIZE / 2 - 3;
        
        // Animation properties
        this.mouthOpen = 0;
        this.mouthDir = 1;
        this.angle = 0;
    }

    update() {
        // Attempt to turn
        if (this.nextVx !== 0 || this.nextVy !== 0) {
            const cx = Math.floor(this.x / CELL_SIZE) * CELL_SIZE + CELL_SIZE / 2;
            const cy = Math.floor(this.y / CELL_SIZE) * CELL_SIZE + CELL_SIZE / 2;
            
            const dist = Math.abs(this.x - cx) + Math.abs(this.y - cy);
            
            // Allow turning if close to the center of a tile
            if (dist <= this.speed) {
                const nextC = Math.floor(this.x / CELL_SIZE) + this.nextVx;
                const nextR = Math.floor(this.y / CELL_SIZE) + this.nextVy;
                
                if (!isWallForPacman(nextC, nextR)) {
                    // Snap to grid center and turn
                    this.x = cx;
                    this.y = cy;
                    this.vx = this.nextVx;
                    this.vy = this.nextVy;
                    this.nextVx = 0;
                    this.nextVy = 0;
                }
            } else if (this.nextVx === -this.vx && this.nextVy === -this.vy) {
                // Immediate reverse is always allowed
                this.vx = this.nextVx;
                this.vy = this.nextVy;
                this.nextVx = 0;
                this.nextVy = 0;
            }
        }

        // Apply movement
        this.x += this.vx * this.speed;
        this.y += this.vy * this.speed;

        // Collision with walls directly ahead
        const cx = Math.floor(this.x / CELL_SIZE) * CELL_SIZE + CELL_SIZE / 2;
        const cy = Math.floor(this.y / CELL_SIZE) * CELL_SIZE + CELL_SIZE / 2;
        
        if (this.vx !== 0) {
            const nextC = Math.floor(this.x / CELL_SIZE) + this.vx;
            const r = Math.floor(this.y / CELL_SIZE);
            if (isWallForPacman(nextC, r)) {
                if ((this.vx > 0 && this.x >= cx) || (this.vx < 0 && this.x <= cx)) {
                    this.x = cx;
                    this.vx = 0; // Stop moving
                }
            }
        }
        if (this.vy !== 0) {
            const nextR = Math.floor(this.y / CELL_SIZE) + this.vy;
            const c = Math.floor(this.x / CELL_SIZE);
            if (isWallForPacman(c, nextR)) {
                if ((this.vy > 0 && this.y >= cy) || (this.vy < 0 && this.y <= cy)) {
                    this.y = cy;
                    this.vy = 0; // Stop moving
                }
            }
        }

        // Screen Edge Warp Logic
        const mapWidth = MAP[0].length * CELL_SIZE;
        if (this.x < -CELL_SIZE / 2) this.x = mapWidth + CELL_SIZE / 2;
        if (this.x > mapWidth + CELL_SIZE / 2) this.x = -CELL_SIZE / 2;

        // Animation update
        if (this.vx === 1) this.angle = 0;
        if (this.vx === -1) this.angle = Math.PI;
        if (this.vy === 1) this.angle = Math.PI / 2;
        if (this.vy === -1) this.angle = -Math.PI / 2;

        if (this.vx !== 0 || this.vy !== 0) {
            this.mouthOpen += 0.08 * this.mouthDir;
            if (this.mouthOpen >= 0.3 || this.mouthOpen <= 0) {
                this.mouthDir *= -1;
            }
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.fillStyle = '#ffff00';
        
        ctx.beginPath();
        const open = Math.max(0.01, this.mouthOpen); // Prevent drawing glitch when mouth is 0
        ctx.arc(0, 0, this.radius, open * Math.PI, (2 - open) * Math.PI);
        ctx.lineTo(0, 0);
        ctx.fill();
        
        ctx.restore();
    }
}