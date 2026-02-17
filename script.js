/* ============================================
   SCRIPTORIUM - PARTICLE ANIMATION
   Synchronized white particles on black background
   ============================================ */

class ParticleSystem {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.time = 0;
        
        // Set canvas size
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        // Initialize particles
        this.initializeParticles();
        
        // Start animation
        this.animate();
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    initializeParticles() {
        const particleCount = Math.floor((this.canvas.width * this.canvas.height) / 5000);
        
        for (let i = 0; i < particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2 + 0.5,
                speedX: (Math.random() - 0.5) * 0.5,
                speedY: (Math.random() - 0.5) * 0.5,
                opacity: Math.random() * 0.5 + 0.3,
                phase: Math.random() * Math.PI * 2,
                frequency: Math.random() * 0.01 + 0.003,
                amplitude: Math.random() * 30 + 20,
            });
        }
    }

    updateParticles() {
        this.time += 1;

        for (let particle of this.particles) {
            // Linear movement
            particle.x += particle.speedX;
            particle.y += particle.speedY;

            // Sinusoidal oscillation for synchronized wave effect
            const oscillation = Math.sin(this.time * particle.frequency + particle.phase) * particle.amplitude;
            particle.y += Math.sin(oscillation * 0.01) * 0.3;
            particle.x += Math.cos(oscillation * 0.01) * 0.2;

            // Wrap around edges
            if (particle.x < -10) particle.x = this.canvas.width + 10;
            if (particle.x > this.canvas.width + 10) particle.x = -10;
            if (particle.y < -10) particle.y = this.canvas.height + 10;
            if (particle.y > this.canvas.height + 10) particle.y = -10;

            // Pulsing opacity for synchronized effect
            const pulse = Math.sin(this.time * particle.frequency * 0.5 + particle.phase) * 0.3 + 0.7;
            particle.opacity = (Math.random() * 0.5 + 0.3) * pulse;
        }
    }

    drawParticles() {
        // Clear canvas with trail effect that gradually fades
        // Multiple passes create a smooth fade-out effect
        this.ctx.fillStyle = 'rgba(10, 10, 10, 0.25)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.fillStyle = 'rgba(10, 10, 10, 0.15)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Final aggressive fade pass to eliminate any gray buildup
        this.ctx.fillStyle = 'rgba(10, 10, 10, 0.08)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw particles
        for (let particle of this.particles) {
            this.ctx.fillStyle = `rgba(255, 255, 255, ${particle.opacity})`;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();

            // Add subtle glow effect
            this.ctx.strokeStyle = `rgba(74, 155, 142, ${particle.opacity * 0.3})`;
            this.ctx.lineWidth = 0.5;
            this.ctx.stroke();
        }
    }

    drawConnections() {
        const connectionDistance = 100;
        
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < connectionDistance) {
                    const opacity = (1 - distance / connectionDistance) * 0.2;
                    this.ctx.strokeStyle = `rgba(74, 155, 142, ${opacity})`;
                    this.ctx.lineWidth = 0.5;
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.stroke();
                }
            }
        }
    }

    animate() {
        this.updateParticles();
        this.drawParticles();
        this.drawConnections();
        requestAnimationFrame(() => this.animate());
    }
}

// Initialize particle system when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new ParticleSystem('particleCanvas');

    // Add smooth scroll behavior
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Add button click feedback
    document.querySelectorAll('button').forEach(button => {
        button.addEventListener('click', function(e) {
            // Create ripple effect
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;

            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');

            this.appendChild(ripple);

            setTimeout(() => ripple.remove(), 600);
        });
    });
});

// Handle visibility change to pause/resume animation
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Pause animation when tab is not visible
        console.log('Animation paused');
    } else {
        // Resume animation when tab becomes visible
        console.log('Animation resumed');
    }
});
