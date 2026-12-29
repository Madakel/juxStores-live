document.addEventListener('DOMContentLoaded', () => {
    // 1. Theme Toggle (shared key across pages)
    const toggleBtn = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('jux_theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    setThemeIcon(savedTheme);

    toggleBtn?.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('jux_theme', next);
        setThemeIcon(next);
    });

    function setThemeIcon(theme) {
        const icon = toggleBtn?.querySelector('i');
        if (icon) icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }

    // 2. Pricing & Totals State
    const form = document.getElementById('checkout-form');
    const subtotal = parseFloat(form?.dataset.subtotal || '0') || 0;
    let shippingFee = 2500;
    let discountRate = 0;

    const shippingEl = document.getElementById('sum-shipping');
    const discountRow = document.getElementById('sum-discount-row');
    const discountEl = document.getElementById('sum-discount');
    const totalEl = document.getElementById('sum-total');

    function formatNGN(amount) {
        return '₦' + amount.toLocaleString('en-NG', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    }

    function recalculateTotals() {
        const discount = subtotal * discountRate;
        const total = Math.max(0, subtotal - discount + shippingFee);

        if (shippingEl) shippingEl.textContent = shippingFee === 0 ? 'Free' : formatNGN(shippingFee);
        if (discountRow) discountRow.hidden = discount <= 0;
        if (discountEl) discountEl.textContent = '-' + formatNGN(discount);
        if (totalEl) totalEl.textContent = formatNGN(total);
    }

    // 3. Delivery Method Selection
    document.querySelectorAll('.option-card').forEach((card) => {
        const radio = card.querySelector('input[type="radio"]');
        card.addEventListener('click', () => {
            document.querySelectorAll('.option-card').forEach((c) => c.classList.remove('selected'));
            card.classList.add('selected');
            if (radio) {
                radio.checked = true;
                shippingFee = parseFloat(radio.dataset.fee || '0') || 0;
                recalculateTotals();
            }
        });
    });

    // 4. Payment Method Tabs
    const stepPayment = document.querySelector('[data-step-indicator="2"]');
    document.querySelectorAll('.payment-tab').forEach((tab) => {
        const radio = tab.querySelector('input[type="radio"]');
        tab.addEventListener('click', () => {
            const target = tab.dataset.payment;
            document.querySelectorAll('.payment-tab').forEach((t) => t.classList.remove('active'));
            document.querySelectorAll('.payment-panel').forEach((p) => p.classList.remove('active'));

            tab.classList.add('active');
            if (radio) radio.checked = true;
            document.getElementById(`panel-${target}`)?.classList.add('active');
            stepPayment?.classList.add('active');
        });
    });

    // 5. Card Input Formatting (when fallback card fields are used)
    const cardNumber = document.getElementById('card_number');
    const cardExpiry = document.getElementById('card_expiry');
    const cardCvc = document.getElementById('card_cvc');

    cardNumber?.addEventListener('input', (e) => {
        const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
        e.target.value = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    });

    cardExpiry?.addEventListener('input', (e) => {
        const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
        e.target.value = digits.length >= 3 ? `${digits.slice(0, 2)} / ${digits.slice(2)}` : digits;
    });

    cardCvc?.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
    });

    // 6. Optional Stripe Elements Mount
    const stripeKey = form?.dataset.stripePublicKey;
    let stripe = null;
    let cardElement = null;

    if (stripeKey && typeof Stripe === 'function') {
        stripe = Stripe(stripeKey);
        const elements = stripe.elements();
        cardElement = elements.create('card');
        const mountEl = document.getElementById('stripe-card-element');
        if (mountEl) cardElement.mount('#stripe-card-element');
    }

    // 7. Promo Code
    const promoBtn = document.getElementById('apply-promo-btn');
    const promoInput = document.getElementById('promo-code');
    const promoMsg = document.getElementById('promo-msg');

    promoBtn?.addEventListener('click', () => {
        const code = (promoInput?.value || '').trim().toUpperCase();
        if (code === 'JUX10') {
            discountRate = 0.1;
            recalculateTotals();
            if (promoMsg) {
                promoMsg.textContent = '10% discount applied with JUX10.';
                promoMsg.style.color = '#059669';
            }
            showToast('Promo code JUX10 applied!');
        } else {
            discountRate = 0;
            recalculateTotals();
            if (promoMsg) {
                promoMsg.textContent = 'Invalid code. Try JUX10.';
                promoMsg.style.color = '#dc2626';
            }
        }
    });

    // 8. Validation + Submit Lock
    const submitBtn = document.getElementById('place-order-btn');
    const stepConfirm = document.querySelector('[data-step-indicator="3"]');

    form?.addEventListener('submit', async (e) => {
        const requiredFields = form.querySelectorAll('#section-shipping [required]');
        let firstInvalid = null;

        requiredFields.forEach((input) => {
            const empty = !input.value.trim();
            input.classList.toggle('invalid', empty);
            if (empty && !firstInvalid) firstInvalid = input;
        });

        if (firstInvalid) {
            e.preventDefault();
            firstInvalid.focus();
            showToast('Please complete all required shipping fields.');
            return;
        }

        const selectedPayment = form.querySelector('input[name="payment_method"]:checked')?.value;

        // If Stripe Elements is active, create a PaymentMethod token before submitting
        if (stripe && cardElement && selectedPayment === 'card') {
            e.preventDefault();
            setSubmitting(true);

            const { paymentMethod, error } = await stripe.createPaymentMethod({
                type: 'card',
                card: cardElement,
            });

            const errBox = document.getElementById('stripe-card-errors');
            if (error) {
                if (errBox) errBox.textContent = error.message;
                setSubmitting(false);
                return;
            }

            if (errBox) errBox.textContent = '';
            const hidden = document.createElement('input');
            hidden.type = 'hidden';
            hidden.name = 'stripe_payment_method_id';
            hidden.value = paymentMethod.id;
            form.appendChild(hidden);
            stepConfirm?.classList.add('active');
            form.submit();
            return;
        }

        stepConfirm?.classList.add('active');
        setSubmitting(true);
    });

    function setSubmitting(busy) {
        if (!submitBtn) return;
        submitBtn.disabled = busy;
        const label = submitBtn.querySelector('.btn-text');
        if (label) label.textContent = busy ? 'Processing Order...' : 'Place Order';
    }

    function showToast(msg) {
        const toast = document.getElementById('checkout-toast');
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2800);
    }

    recalculateTotals();
});