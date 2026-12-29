document.addEventListener('DOMContentLoaded', () => {
    // 1. Theme Toggle with Local Storage Persistence
    const toggleBtn = document.getElementById('about-theme-toggle');
    const savedTheme = localStorage.getItem('jux_theme') || 'light';

    document.documentElement.setAttribute('data-theme', savedTheme);
    updateToggleUI(savedTheme);

    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('jux_theme', next);
            updateToggleUI(next);
        });
    }

    function updateToggleUI(theme) {
        if (!toggleBtn) return;
        const icon = toggleBtn.querySelector('i');
        const label = toggleBtn.querySelector('span');
        if (theme === 'dark') {
            if (icon) icon.className = 'fa-solid fa-sun';
            if (label) label.textContent = 'Light Mode';
        } else {
            if (icon) icon.className = 'fa-solid fa-moon';
            if (label) label.textContent = 'Dark Mode';
        }
    }

    // 2. Smooth Animated Counters
    const counters = document.querySelectorAll('.stat-number');
    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'), 10);
        const step = Math.max(1, Math.ceil(target / 60));
        let count = 0;

        const updateCount = () => {
            count += step;
            if (count >= target) {
                counter.textContent = target.toLocaleString() + (target === 98 ? '%' : '+');
            } else {
                counter.textContent = count.toLocaleString();
                requestAnimationFrame(updateCount);
            }
        };
        updateCount();
    });
});