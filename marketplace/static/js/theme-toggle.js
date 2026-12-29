document.addEventListener('DOMContentLoaded', () => {
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const rootElement = document.documentElement;

    // 1. Determine Initial Theme (Saved Preference OR System Preference)
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme) {
        rootElement.setAttribute('data-theme', savedTheme);
        updateToggleButtonUI(savedTheme);
    } else if (systemPrefersDark) {
        rootElement.setAttribute('data-theme', dark);
        updateToggleButtonUI('dark');
    } else {
        rootElement.setAttribute('data-theme', 'light');
        updateToggleButtonUI('light');
    }

    // 2. Handle Click Event to Toggle Theme
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = rootElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

            rootElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateToggleButtonUI(newTheme);
        });
    }

    // 3. Update Icon/Text on the Toggle Button
    function updateToggleButtonUI(theme) {
        if (!themeToggleBtn) return;

        const icon = themeToggleBtn.querySelector('i');
        const textSpan = themeToggleBtn.querySelector('.theme-text');

        if (theme === 'dark') {
            if (icon) icon.className = 'fa-solid fa-sun'; // Sun icon for light mode switch
            if (textSpan) textSpan.textContent = 'Light Mode';
        } else {
            if (icon) icon.className = 'fa-solid fa-moon'; // Moon icon for dark mode switch
            if (textSpan) textSpan.textContent = 'Dark Mode';
        }
    }
});