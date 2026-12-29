document.addEventListener('DOMContentLoaded', () => {
    // 1. Light / Dark Theme Toggle
    const toggleBtn = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('jux_theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('jux_theme', next);
            updateThemeIcon(next);
        });
    }

    function updateThemeIcon(theme) {
        if (!toggleBtn) return;
        const icon = toggleBtn.querySelector('i');
        if (icon) {
            icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
        }
    }

    // 2. Quantity Stepper Buttons (- / +)
    document.querySelectorAll('.qty-stepper').forEach((stepper) => {
        const input = stepper.querySelector('.qty-input');
        const minus = stepper.querySelector('.minus');
        const plus = stepper.querySelector('.plus');

        if (!input) return;

        minus?.addEventListener('click', () => {
            const val = parseInt(input.value, 10) || 1;
            if (val > 1) input.value = val - 1;
        });

        plus?.addEventListener('click', () => {
            const val = parseInt(input.value, 10) || 1;
            const max = parseInt(input.max, 10) || 99;
            if (val < max) input.value = val + 1;
        });
    });

    // 3. Free Shipping Progress Bar
    const shippingBanner = document.getElementById('shipping-banner');
    const subtotalEl = document.getElementById('summary-subtotal');
    const progressEl = document.getElementById('shipping-progress');
    const shippingMsg = document.getElementById('shipping-message');

    function parseNaira(text) {
        return parseFloat((text || '0').replace(/[^0-9.]/g, '')) || 0;
    }

    function formatNaira(amount) {
        return '₦' + amount.toLocaleString('en-NG', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    }

    const rawSubtotal = subtotalEl ? parseNaira(subtotalEl.textContent) : 0;

    if (shippingBanner && progressEl && shippingMsg) {
        const threshold = parseFloat(shippingBanner.dataset.threshold) || 50000;
        const pct = Math.min(100, (rawSubtotal / threshold) * 100);
        progressEl.style.width = pct + '%';

        if (rawSubtotal >= threshold) {
            shippingMsg.innerHTML = 'Awesome! You have unlocked <strong>Free Shipping</strong>.';
        } else {
            const remaining = threshold - rawSubtotal;
            shippingMsg.innerHTML = `Add <strong>${formatNaira(remaining)}</strong> more to unlock <strong>Free Shipping</strong>!`;
        }
    }

    // 4. Interactive Promo Code (Demo: JUX10 = 10% off)
    const applyBtn = document.getElementById('apply-promo');
    const promoInput = document.getElementById('promo-input');
    const promoFeedback = document.getElementById('promo-feedback');
    const discountRow = document.getElementById('discount-row');
    const discountEl = document.getElementById('summary-discount');
    const totalEl = document.getElementById('summary-total');

    applyBtn?.addEventListener('click', () => {
        const code = (promoInput?.value || '').trim().toUpperCase();

        if (code === 'JUX10') {
            const discount = rawSubtotal * 0.1;
            const newTotal = Math.max(0, rawSubtotal - discount);

            if (discountRow) discountRow.style.display = 'flex';
            if (discountEl) discountEl.textContent = '-' + formatNaira(discount);
            if (totalEl) totalEl.textContent = formatNaira(newTotal);
            if (promoFeedback) {
                promoFeedback.textContent = 'Promo code JUX10 applied (10% off)!';
                promoFeedback.style.color = '#059669';
            }
            showToast('Promo code JUX10 applied!');
        } else {
            if (discountRow) discountRow.style.display = 'none';
            if (totalEl) totalEl.textContent = formatNaira(rawSubtotal);
            if (promoFeedback) {
                promoFeedback.textContent = 'Invalid code. Try JUX10 for 10% off.';
                promoFeedback.style.color = '#dc2626';
            }
        }
    });

    // 5. Save for Later Toast Feedback
    document.getElementById('btn-clear-hint')?.addEventListener('click', () => {
        showToast('Your cart items are safely saved.');
    });

    function showToast(message) {
        const toast = document.getElementById('cart-toast');
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2800);
    }
});