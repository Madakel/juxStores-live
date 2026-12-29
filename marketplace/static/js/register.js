/* ==========================================================================
   1. SHARED THEME TOGGLE (LIGHT / DARK MODE) LOGIC
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    const themeToggleBtn = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    const themeLabel = document.getElementById('themeLabel');

    // Retrieve saved theme or detect system preference
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    // Apply initial theme on load
    if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
        applyTheme('dark');
    } else {
        applyTheme('light');
    }

    // Toggle button event listener
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme') || 
                (systemPrefersDark ? 'dark' : 'light');
            
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            applyTheme(newTheme);
            localStorage.setItem('theme', newTheme);
        });
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);

        if (themeIcon && themeLabel) {
            if (theme === 'dark') {
                themeIcon.className = 'fa-solid fa-sun';
                themeLabel.textContent = 'Light';
            } else {
                themeIcon.className = 'fa-solid fa-moon';
                themeLabel.textContent = 'Dark';
            }
        }
    }

    /* ==========================================================================
       2. PASSWORD VISIBILITY TOGGLE
       ========================================================================== */
    const togglePasswordBtn = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');
    const toggleIcon = document.getElementById('toggleIcon');

    if (togglePasswordBtn && passwordInput && toggleIcon) {
        togglePasswordBtn.addEventListener('click', () => {
            const isPassword = passwordInput.getAttribute('type') === 'password';
            passwordInput.setAttribute('type', isPassword ? 'text' : 'password');
            toggleIcon.className = isPassword ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
        });
    }

    /* ==========================================================================
       3. REGISTRATION FORM VALIDATION & INTERACTION
       ========================================================================== */
    const registerForm = document.getElementById('registerForm');

    if (registerForm) {
        const fullNameInput = document.getElementById('fullName');
        const emailInput = document.getElementById('email');
        const confirmPasswordInput = document.getElementById('confirmPassword');
        const termsCheck = document.getElementById('termsCheck');
        const submitBtn = document.getElementById('submitBtn');

        // Error message elements
        const fullNameError = document.getElementById('fullNameError');
        const emailError = document.getElementById('emailError');
        const passwordError = document.getElementById('passwordError');
        const confirmPasswordError = document.getElementById('confirmPasswordError');
        const termsError = document.getElementById('termsError');

        // Clear error text on user input
        if (fullNameInput) fullNameInput.addEventListener('input', () => clearError(fullNameError));
        if (emailInput) emailInput.addEventListener('input', () => clearError(emailError));
        if (passwordInput) passwordInput.addEventListener('input', () => clearError(passwordError));
        
        if (confirmPasswordInput) {
            confirmPasswordInput.addEventListener('input', () => {
                clearError(confirmPasswordError);
                validatePasswordMatch();
            });
        }

        if (termsCheck) {
            termsCheck.addEventListener('change', () => clearError(termsError));
        }

        // Live validation on blur
        if (emailInput) emailInput.addEventListener('blur', validateEmail);

        // Submit Form Handler
        registerForm.addEventListener('submit', (e) => {
            let isValid = true;

            // Full Name Validation
            if (fullNameInput && fullNameInput.value.trim() === '') {
                showError(fullNameError, 'Please enter your full name.');
                isValid = false;
            }

            // Email Validation
            if (!validateEmail()) {
                isValid = false;
            }

            // Password Length Check
            if (passwordInput && passwordInput.value.length < 8) {
                showError(passwordError, 'Password must be at least 8 characters long.');
                isValid = false;
            }

            // Confirm Password Check
            if (!validatePasswordMatch()) {
                isValid = false;
            }

            // Terms & Conditions Checkbox
            if (termsCheck && !termsCheck.checked) {
                showError(termsError, 'You must agree to the Terms and Privacy Policy.');
                isValid = false;
            }

            // Prevent form submission if validation fails
            if (!isValid) {
                e.preventDefault();
                return;
            }

            // Show Loading State on submit button
            if (submitBtn) {
                setLoadingState(submitBtn, true);
            }
        });

        // Helper: Validate Email Format
        function validateEmail() {
            if (!emailInput) return true;
            const emailValue = emailInput.value.trim();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (emailValue === '') {
                showError(emailError, 'Email address is required.');
                return false;
            } else if (!emailRegex.test(emailValue)) {
                showError(emailError, 'Please enter a valid email address.');
                return false;
            } else {
                clearError(emailError);
                return true;
            }
        }

        // Helper: Password Match Check
        function validatePasswordMatch() {
            if (!passwordInput || !confirmPasswordInput) return true;
            
            if (confirmPasswordInput.value !== '' && passwordInput.value !== confirmPasswordInput.value) {
                showError(confirmPasswordError, 'Passwords do not match.');
                return false;
            } else {
                clearError(confirmPasswordError);
                return true;
            }
        }

        // Helper: Show Error Message
        function showError(element, message) {
            if (element) {
                element.textContent = message;
                element.style.opacity = '1';
            }
        }

        // Helper: Clear Error Message
        function clearError(element) {
            if (element) {
                element.textContent = '';
                element.style.opacity = '0';
            }
        }

        // Helper: Loading Button State
        function setLoadingState(button, isLoading) {
            const btnText = button.querySelector('.btn-text');
            const btnIcon = button.querySelector('.btn-icon');

            if (isLoading) {
                button.disabled = true;
                if (btnText) btnText.textContent = 'Creating Account...';
                if (btnIcon) btnIcon.className = 'fa-solid fa-spinner fa-spin btn-icon';
            } else {
                button.disabled = false;
                if (btnText) btnText.textContent = 'Create Account';
                if (btnIcon) btnIcon.className = 'fa-solid fa-arrow-right btn-icon';
            }
        }
    }
});