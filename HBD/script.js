// ===== Birthday Website for Zeze - Slide Version =====

let currentSlide = 0;
const totalSlides = 5;

document.addEventListener('DOMContentLoaded', () => {
    // ===== INTRO SCREEN =====
    const introScreen = document.getElementById('intro-screen');
    const openBtn = document.getElementById('open-btn');
    const mainContent = document.getElementById('main-content');

    openBtn.addEventListener('click', () => {
        introScreen.classList.add('hide');

        // Play music on user click (browser allows audio after user gesture)
        const bgMusic = document.getElementById('bg-music');
        if (bgMusic) {
            bgMusic.volume = 0.5;
            bgMusic.play().catch(() => { });
        }

        setTimeout(() => {
            introScreen.style.display = 'none';
            mainContent.classList.remove('hidden');
            startConfetti();
        }, 1000);
    });

    // ===== SLIDE DOTS CLICK =====
    document.querySelectorAll('.dot').forEach(dot => {
        dot.addEventListener('click', () => {
            const slideIndex = parseInt(dot.getAttribute('data-slide'));
            goToSlide(slideIndex);
        });
    });

    // ===== KEYBOARD NAVIGATION =====
    document.addEventListener('keydown', (e) => {
        if (mainContent.classList.contains('hidden')) return;
        if (document.getElementById('photo-modal').classList.contains('active')) return;

        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            if (currentSlide < totalSlides - 1) goToSlide(currentSlide + 1);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            if (currentSlide > 0) goToSlide(currentSlide - 1);
        }
    });

    // ===== SWIPE SUPPORT (TOUCH) =====
    let touchStartX = 0;
    let touchStartY = 0;

    document.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
        if (mainContent.classList.contains('hidden')) return;
        if (document.getElementById('photo-modal').classList.contains('active')) return;

        const touchEndX = e.changedTouches[0].screenX;
        const touchEndY = e.changedTouches[0].screenY;
        const diffX = touchStartX - touchEndX;
        const diffY = touchStartY - touchEndY;

        // Only trigger swipe if horizontal movement is dominant and large enough
        if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 60) {
            if (diffX > 0 && currentSlide < totalSlides - 1) {
                goToSlide(currentSlide + 1);
            } else if (diffX < 0 && currentSlide > 0) {
                goToSlide(currentSlide - 1);
            }
        }
    }, { passive: true });

    // ===== CONFETTI EFFECT =====
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    let confettiPieces = [];
    let confettiActive = false;

    function resizeCanvas() {
        if (canvas) {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class ConfettiPiece {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height - canvas.height;
            this.size = Math.random() * 10 + 5;
            this.speedY = Math.random() * 3 + 2;
            this.speedX = Math.random() * 4 - 2;
            this.rotation = Math.random() * 360;
            this.rotationSpeed = Math.random() * 10 - 5;
            this.opacity = 1;
            this.color = this.getRandomColor();
            this.shape = Math.random() > 0.5 ? 'rect' : 'circle';
        }

        getRandomColor() {
            const colors = [
                '#f472b6', '#a78bfa', '#fbbf24', '#fb7185',
                '#34d399', '#60a5fa', '#f97316', '#ec4899',
                '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'
            ];
            return colors[Math.floor(Math.random() * colors.length)];
        }

        update() {
            this.y += this.speedY;
            this.x += this.speedX;
            this.rotation += this.rotationSpeed;
            this.speedX += Math.sin(this.y * 0.01) * 0.1;

            if (this.y > canvas.height + 20) {
                this.y = -20;
                this.x = Math.random() * canvas.width;
                this.opacity = 1;
            }
        }

        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate((this.rotation * Math.PI) / 180);
            ctx.globalAlpha = this.opacity;
            ctx.fillStyle = this.color;

            if (this.shape === 'rect') {
                ctx.fillRect(-this.size / 2, -this.size / 4, this.size, this.size / 2);
            } else {
                ctx.beginPath();
                ctx.arc(0, 0, this.size / 3, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();
        }
    }

    window.startConfetti = function () {
        if (!ctx) return;
        confettiActive = true;
        confettiPieces = [];
        for (let i = 0; i < 150; i++) {
            confettiPieces.push(new ConfettiPiece());
        }
        animateConfetti();

        setTimeout(() => {
            confettiActive = false;
        }, 8000);
    };

    // Make it accessible on first call too
    startConfetti = window.startConfetti;

    function animateConfetti() {
        if (!confettiActive && confettiPieces.every(p => p.y > canvas.height)) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            return;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        confettiPieces.forEach(piece => {
            piece.update();
            piece.draw();
            if (!confettiActive) {
                piece.opacity -= 0.01;
            }
        });

        requestAnimationFrame(animateConfetti);
    }

    // ===== PHOTO GALLERY MODAL =====
    const modal = document.getElementById('photo-modal');
    const modalOverlay = document.getElementById('modal-overlay');
    const modalClose = document.getElementById('modal-close');
    const modalImage = document.getElementById('modal-image');
    const modalCaption = document.getElementById('modal-caption');

    document.querySelectorAll('.gallery-item').forEach(item => {
        item.addEventListener('click', () => {
            const img = item.querySelector('img');
            const caption = item.getAttribute('data-caption');
            modalImage.src = img.src;
            modalImage.alt = img.alt;
            modalCaption.textContent = caption || '';
            modal.classList.add('active');
        });
    });

    function closeModal() {
        modal.classList.remove('active');
    }

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalOverlay) modalOverlay.addEventListener('click', closeModal);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });

    // ===== CANDLE BLOW =====
    const blowBtn = document.getElementById('blow-btn');
    const flame = document.getElementById('flame');
    const blowText = document.getElementById('blow-text');
    let candleLit = true;

    if (blowBtn) {
        blowBtn.addEventListener('click', () => {
            if (candleLit) {
                flame.classList.add('blown');
                blowBtn.textContent = '🔥 Nyalakan Lagi';
                blowText.textContent = '🎉 Yeay! Semoga harapanmu terkabul! 🎉';
                blowText.style.color = '#ec4899';
                blowText.style.fontWeight = '600';
                blowText.style.fontSize = '1rem';
                candleLit = false;

                if (window.startConfetti) window.startConfetti();
                createCelebrationText();
            } else {
                flame.classList.remove('blown');
                blowBtn.textContent = '🌬️ Tiup Lilin';
                blowText.textContent = 'Klik untuk tiup lilinnya dan buat harapan! ✨';
                blowText.style.color = '#9ca3af';
                blowText.style.fontWeight = '400';
                blowText.style.fontSize = '0.85rem';
                candleLit = true;
            }
        });
    }

    function createCelebrationText() {
        const emojis = ['🎉', '🎊', '🥳', '✨', '💖', '🎂', '🎈', '⭐'];
        const container = document.getElementById('cake-container');

        for (let i = 0; i < 12; i++) {
            const emoji = document.createElement('span');
            emoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            emoji.style.cssText = `
                position: absolute;
                font-size: ${Math.random() * 20 + 15}px;
                left: ${Math.random() * 100}%;
                top: 50%;
                pointer-events: none;
                animation: celebrateFloat 2s ease-out forwards;
                z-index: 10;
            `;
            container.appendChild(emoji);
            setTimeout(() => emoji.remove(), 2000);
        }
    }

    // Dynamic celebration animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes celebrateFloat {
            0% { opacity: 1; transform: translateY(0) scale(0.5); }
            100% { opacity: 0; transform: translateY(-200px) scale(1.5) rotate(180deg); }
        }
    `;
    document.head.appendChild(style);
});

// ===== SLIDE NAVIGATION (Global) =====
let isTransitioning = false;

function goToSlide(index) {
    if (index < 0 || index >= totalSlides || index === currentSlide || isTransitioning) return;

    isTransitioning = true;

    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    const goingForward = index > currentSlide;

    // --- Exit current slide ---
    const currentEl = slides[currentSlide];
    // Set exit direction: if going forward, current slides out to the left; if back, to the right
    currentEl.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    currentEl.style.transform = goingForward ? 'translateX(-80px)' : 'translateX(80px)';
    currentEl.style.opacity = '0';
    currentEl.style.pointerEvents = 'none';
    currentEl.classList.remove('active');

    // --- Enter new slide ---
    const newEl = slides[index];
    // Position new slide off-screen first (no transition during positioning)
    newEl.style.transition = 'none';
    newEl.style.transform = goingForward ? 'translateX(80px)' : 'translateX(-80px)';
    newEl.style.opacity = '0';
    newEl.style.pointerEvents = 'none';
    newEl.classList.add('active');

    // Force browser to apply the starting position before animating
    void newEl.offsetWidth;

    // Now animate the new slide in
    newEl.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    newEl.style.transform = 'translateX(0)';
    newEl.style.opacity = '1';
    newEl.style.pointerEvents = 'auto';

    // Update dots
    dots.forEach(d => d.classList.remove('active'));
    if (dots[index]) dots[index].classList.add('active');

    // Clean up after transition
    setTimeout(() => {
        // Reset inline styles on old slide so CSS classes control it
        currentEl.style.transition = '';
        currentEl.style.transform = '';
        currentEl.style.opacity = '';
        currentEl.style.pointerEvents = '';

        // Reset inline styles on new slide too, let .active class handle it
        newEl.style.transition = '';
        newEl.style.transform = '';
        newEl.style.opacity = '';
        newEl.style.pointerEvents = '';

        isTransitioning = false;
    }, 550);

    currentSlide = index;
}
