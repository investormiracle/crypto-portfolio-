// =============================================
// Investor Miracle - Crypto Portfolio
// Main JavaScript File
// Web3 Cyber-Neon Vibe | @InvestorMira
// =============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('%cInvestor Miracle Portfolio - Web3 vibes activated 🔥', 
                'color: #a855f7; font-weight: bold; font-size: 14px;');

    // 1. Navbar Mobile Menu (Hamburger) - Future proof
    initMobileMenu();

    // 2. Smooth scrolling for internal links
    initSmoothScroll();

    // 3. Fake live price updater (for trending page)
    if (document.getElementById('coinsGrid')) {
        initFakePriceUpdater();
    }

    // 4. Vibe level click effect (on About page)
    initVibeLevel();

    // 5. Add "GM" greeting based on time (fun touch)
    addGmGreeting();
});

// ====================== FUNCTIONS ======================

// Mobile Menu (ready for when you add hamburger)
function initMobileMenu() {
    // You can expand this later when adding a hamburger button
    console.log('Mobile menu ready (expandable)');
}

// Smooth Scroll for any anchor links
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Fake live price updater for Trending Coins page
function initFakePriceUpdater() {
    const priceElements = document.querySelectorAll('.coin-card .text-2xl.font-bold');
    
    setInterval(() => {
        priceElements.forEach((el, index) => {
            if (Math.random() > 0.7) { // Random small changes
                let currentPrice = parseFloat(el.textContent.replace(/[$,]/g, ''));
                const change = (Math.random() * 40 - 20) / 100; // ±0.2%
                currentPrice = (currentPrice * (1 + change)).toFixed(2);
                
                if (el.textContent.includes('$')) {
                    el.textContent = '$' + currentPrice;
                } else {
                    el.textContent = currentPrice;
                }
            }
        });
    }, 4500); // Update every 4.5 seconds
}

// Vibe Level Click Animation (About page)
function initVibeLevel() {
    const vibeContainer = document.querySelector('.vibe-meter');
    if (!vibeContainer) return;

    vibeContainer.parentElement.addEventListener('click', () => {
        const vibeText = document.querySelector('.text-7xl.font-bold');
        if (vibeText) {
            vibeText.style.transition = 'transform 0.3s';
            vibeText.style.transform = 'scale(1.15)';
            
            setTimeout(() => {
                vibeText.style.transform = 'scale(1)';
            }, 300);
        }

        // Confetti burst effect
        createSimpleConfetti();
    });
}

// Simple Confetti for Vibe Level
function createSimpleConfetti() {
    for (let i = 0; i < 30; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.textContent = ['🔥', '🚀', '💎', '🪙', '✨'][Math.floor(Math.random() * 5)];
            confetti.style.position = 'fixed';
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.top = '-20px';
            confetti.style.fontSize = '20px';
            confetti.style.zIndex = '9999';
            confetti.style.pointerEvents = 'none';
            document.body.appendChild(confetti);

            let y = -20;
            const speed = Math.random() * 8 + 6;

            const fall = setInterval(() => {
                y += speed;
                confetti.style.top = y + 'px';
                confetti.style.transform = `rotate(${y * 4}deg)`;

                if (y > window.innerHeight) {
                    clearInterval(fall);
                    confetti.remove();
                }
            }, 16);
        }, i * 40);
    }
}

// Time-based GM greeting
function addGmGreeting() {
    const hour = new Date().getHours();
    let greeting = "GM";

    if (hour >= 18 || hour < 5) greeting = "GN";
    else if (hour >= 12) greeting = "GA";

    console.log(`%c${greeting} ser from Port Harcourt! 🌍`, 
                'color: #22d3ee; font-style: italic;');
}

// Bonus: Make all "Add to Watchlist" buttons have same behavior
document.addEventListener('click', (e) => {
    if (e.target.textContent.includes('Add to Watchlist') || 
        e.target.textContent.includes('Added ✓')) {
        
        const btn = e.target;
        const original = btn.textContent;
        
        btn.style.transition = 'all 0.3s';
        btn.textContent = 'Added to Watchlist ✓';
        btn.classList.add('!bg-emerald-500/20', '!border-emerald-500', '!text-emerald-400');
        
        setTimeout(() => {
            btn.textContent = original;
            btn.classList.remove('!bg-emerald-500/20', '!border-emerald-500', '!text-emerald-400');
        }, 1800);
    }
});

// Keyboard shortcut: Press "/" to focus search on trending page
document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.getElementById('searchInput')) {
        e.preventDefault();
        document.getElementById('searchInput').focus();
    }
});