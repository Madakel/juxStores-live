document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initLanguageSwitcher();
    initCountdownTimer();
    initSearchSuggestions();
    initCategoryScroll();
});

/* ==========================================================================
   1. LIGHT & DARK MODE TOGGLE (WITH LOCAL STORAGE)
   ========================================================================== */
function initThemeToggle() {
    const themeBtn = document.getElementById('theme-toggle-btn');
    const currentTheme = localStorage.getItem('jux_theme') || 'light';

    // Apply saved theme on initial page load
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcon(currentTheme);

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            let activeTheme = document.documentElement.getAttribute('data-theme');
            let newTheme = activeTheme === 'dark' ? 'light' : 'dark';

            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('jux_theme', newTheme);
            updateThemeIcon(newTheme);
        });
    }
}

function updateThemeIcon(theme) {
    const themeIcon = document.querySelector('#theme-toggle-btn i');
    if (themeIcon) {
        if (theme === 'dark') {
            themeIcon.className = 'fa-solid fa-sun';
        } else {
            themeIcon.className = 'fa-solid fa-moon';
        }
    }
}

/* ==========================================================================
   2. LANGUAGE SWITCHER (DYNAMIC UI TRANSLATION)
   ========================================================================== */
const translations = {
    en: {
        ticker: "⚡ FREE SHIPPING ON ALL ORDERS + 90-DAY FREE RETURNS ⚡",
        heroTitle: "Shop Like a Billionaire",
        heroSubtitle: "Discover massive discounts, trending products, and daily mega-deals.",
        searchPlaceholder: "Search clothes, electronics, home decor...",
        searchBtn: "Search",
        allDeals: "All Deals",
        flashDeals: "Lightning Flash Deals",
        seeAll: "See All",
        viewDeal: "View Deal"
    },
    es: {
        ticker: "⚡ ENVÍO GRATIS EN TODOS LOS PEDIDOS + DEVOLUCIONES EN 90 DÍAS ⚡",
        heroTitle: "Compra Como un Multimillonario",
        heroSubtitle: "Descubre descuentos masivos, productos de tendencia y ofertas diarias.",
        searchPlaceholder: "Buscar ropa, electrónica, decoración...",
        searchBtn: "Buscar",
        allDeals: "Todas las Ofertas",
        flashDeals: "Ofertas Relámpago",
        seeAll: "Ver Todo",
        viewDeal: "Ver Oferta"
    },
    fr: {
        ticker: "⚡ LIVRAISON GRATUITE + RETOURS GRATUITS SOUS 90 JOURS ⚡",
        heroTitle: "Achetez Comme un Milliardaire",
        heroSubtitle: "Découvrez des remises massives, des produits tendance et des ventes flash.",
        searchPlaceholder: "Rechercher des vêtements, de l'électronique...",
        searchBtn: "Rechercher",
        allDeals: "Toutes les Offres",
        flashDeals: "Ventes Flash Éclair",
        seeAll: "Voir Tout",
        viewDeal: "Voir l'Offre"
    }
};

function initLanguageSwitcher() {
    const langSelect = document.getElementById('language-select');
    const savedLang = localStorage.getItem('jux_lang') || 'en';

    if (langSelect) {
        langSelect.value = savedLang;
        applyTranslations(savedLang);

        langSelect.addEventListener('change', (e) => {
            const chosenLang = e.target.value;
            localStorage.setItem('jux_lang', chosenLang);
            applyTranslations(chosenLang);
        });
    }
}

function applyTranslations(lang) {
    const dict = translations[lang] || translations.en;

    const elements = {
        '.welcome-ticker': dict.ticker,
        '.hero-title': dict.heroTitle,
        '.hero-subtitle': dict.heroSubtitle,
        '.hero-search-btn': `<i class="fa-solid fa-magnifying-glass"></i> ${dict.searchBtn}`,
        '.flash-title': `<i class="fa-solid fa-bolt"></i> ${dict.flashDeals}`
    };

    for (const [selector, text] of Object.entries(elements)) {
        const el = document.querySelector(selector);
        if (el) el.innerHTML = text;
    }

    const searchInput = document.querySelector('.hero-search-input');
    if (searchInput) searchInput.placeholder = dict.searchPlaceholder;

    document.querySelectorAll('.card-action-btn').forEach(btn => {
        btn.textContent = dict.viewDeal;
    });
}

/* ==========================================================================
   3. FLASH SALE COUNTDOWN TIMER
   ========================================================================== */
function initCountdownTimer() {
    const timerContainer = document.querySelector('.flash-header');
    if (!timerContainer) return;

    // Create Timer Element dynamically
    const timerSpan = document.createElement('span');
    timerSpan.className = 'flash-timer';
    timerSpan.style.cssText = 'font-weight: 700; color: #e61e2b; background: rgba(230, 30, 43, 0.1); padding: 0.3rem 0.6rem; border-radius: 6px; font-size: 0.85rem; margin-left: 0.5rem;';
    
    const flashTitle = document.querySelector('.flash-title');
    if (flashTitle) flashTitle.appendChild(timerSpan);

    // Set countdown for 5 hours from current session
    let durationInSeconds = 5 * 60 * 60;

    const interval = setInterval(() => {
        let hours = Math.floor(durationInSeconds / 3600);
        let minutes = Math.floor((durationInSeconds % 3600) / 60);
        let seconds = durationInSeconds % 60;

        timerSpan.textContent = `Ends in: ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

        if (--durationInSeconds < 0) {
            clearInterval(interval);
            timerSpan.textContent = "Flash Sale Ended!";
        }
    }, 1000);
}

function pad(num) {
    return num < 10 ? '0' + num : num;
}

/* ==========================================================================
   4. LIVE SEARCH AUTO-SUGGEST
   ========================================================================== */
function initSearchSuggestions() {
    const searchInput = document.querySelector('.hero-search-input');
    if (!searchInput) return;

    const suggestions = ['Wireless Earbuds', 'Smart Watches', 'Anime Action Figures', 'Gaming Keyboards', 'Running Shoes', 'LED Strip Lights'];
    
    // Create Dropdown Box
    const suggestionBox = document.createElement('div');
    suggestionBox.className = 'search-suggestions-box';
    suggestionBox.style.cssText = 'position: absolute; top: 100%; left: 0; right: 0; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.15); display: none; z-index: 1000; margin-top: 0.5rem; overflow: hidden;';
    
    const heroBox = document.querySelector('.hero-search-box');
    if (heroBox) {
        heroBox.style.position = 'relative';
        heroBox.appendChild(suggestionBox);
    }

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        suggestionBox.innerHTML = '';

        if (query.length > 0) {
            const matches = suggestions.filter(item => item.toLowerCase().includes(query));
            if (matches.length > 0) {
                matches.forEach(match => {
                    const item = document.createElement('div');
                    item.style.cssText = 'padding: 0.75rem 1.25rem; cursor: pointer; border-bottom: 1px solid var(--border-color); text-align: left; font-size: 0.95rem;';
                    item.textContent = match;
                    item.addEventListener('click', () => {
                        searchInput.value = match;
                        suggestionBox.style.display = 'none';
                    });
                    suggestionBox.appendChild(item);
                });
                suggestionBox.style.display = 'block';
            } else {
                suggestionBox.style.display = 'none';
            }
        } else {
            suggestionBox.style.display = 'none';
        }
    });

    document.addEventListener('click', (e) => {
        if (!heroBox.contains(e.target)) {
            suggestionBox.style.display = 'none';
        }
    });
}

/* ==========================================================================
   5. CATEGORY CAROUSEL DRAG & SCROLL
   ========================================================================== */
function initCategoryScroll() {
    const container = document.querySelector('.category-pills-container');
    if (!container) return;

    let isDown = false;
    let startX, scrollLeft;

    container.addEventListener('mousedown', (e) => {
        isDown = true;
        startX = e.pageX - container.offsetLeft;
        scrollLeft = container.scrollLeft;
    });

    container.addEventListener('mouseleave', () => { isDown = false; });
    container.addEventListener('mouseup', () => { isDown = false; });

    container.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - container.offsetLeft;
        const walk = (x - startX) * 2;
        container.scrollLeft = scrollLeft - walk;
    });
}

(() => {
    const rainContainer = document.getElementById("summer-rain");
    const offerEl = document.getElementById("live-offer-text");
    const clockEl = document.getElementById("countdown-clock");

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 1. Subtle light-rain streaks (capped for smooth mobile performance)
    if (rainContainer && !prefersReduced) {
        const dropCount = window.innerWidth < 640 ? 18 : 34;
        const fragment = document.createDocumentFragment();

        for (let i = 0; i < dropCount; i += 1) {
            const drop = document.createElement("span");
            drop.className = "rain-drop";
            drop.style.left = `${Math.random() * 100}%`;
            drop.style.height = `${16 + Math.random() * 28}px`;
            drop.style.opacity = `${0.25 + Math.random() * 0.5}`;
            drop.style.animationDuration = `${1.4 + Math.random() * 1.8}s`;
            drop.style.animationDelay = `${Math.random() * 2.5}s`;
            fragment.appendChild(drop);
        }
        rainContainer.appendChild(fragment);
    }

    // 2. Rotating live offer highlights
    if (offerEl) {
        const offers = [
            "Live Drop: Up to 30% Off Curated Picks",
            "Summer Heatwave: Bundle & Save on Essentials",
            "Flash Window: Priority Dispatch on Orders Today",
        ];
        let index = 0;
        window.setInterval(() => {
            index = (index + 1) % offers.length;
            offerEl.textContent = offers[index];
        }, 4200);
    }

    // 3. Rolling daily drop countdown (resets cleanly at midnight)
    if (clockEl) {
        const updateClock = () => {
            const now = new Date();
            const midnight = new Date(now);
            midnight.setHours(24, 0, 0, 0);
            const diffSec = Math.max(0, Math.floor((midnight - now) / 1000));

            const h = String(Math.floor(diffSec / 3600)).padStart(2, "0");
            const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, "0");
            const s = String(diffSec % 60).padStart(2, "0");
            clockEl.textContent = `${h}:${m}:${s}`;
        };

        updateClock();
        window.setInterval(updateClock, 1000);
    }
})();