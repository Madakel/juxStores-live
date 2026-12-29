/* ==========================================================================
   1. THEME TOGGLE (LIGHT / DARK MODE) LOGIC
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    const themeToggleBtn = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    const themeLabel = document.getElementById('themeLabel');

    // Retrieve saved theme or detect system preference
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    // Apply initial theme on page load
    if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
        applyTheme('dark');
    } else {
        applyTheme('light');
    }

    // Toggle button click listener
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme') || 
                (systemPrefersDark ? 'dark' : 'light');
            
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            applyTheme(newTheme);
            localStorage.setItem('theme', newTheme);
        });
    }

    // Function to apply theme attribute & update UI controls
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
            
            // Toggle eye / eye-slash icon
            toggleIcon.className = isPassword ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
        });
    }

    /* ==========================================================================
       3. CLIENT-SIDE VALIDATION & MODERN FORM HANDLING
       ========================================================================== */
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const currentForm = loginForm || registerForm;

    if (currentForm) {
        const emailInput = document.getElementById('email');
        const emailError = document.getElementById('emailError');
        const passwordError = document.getElementById('passwordError');
        const submitBtn = document.getElementById('submitBtn');

        // Real-time email validation on input focus out or typing
        if (emailInput) {
            emailInput.addEventListener('blur', validateEmail);
            emailInput.addEventListener('input', () => clearError(emailError));
        }

        if (passwordInput) {
            passwordInput.addEventListener('input', () => clearError(passwordError));
        }

        // Form Submit Handler
        currentForm.addEventListener('submit', (e) => {
            let isValid = true;

            // Validate Email
            if (emailInput && !validateEmail()) {
                isValid = false;
            }

            // Validate Password
            if (passwordInput && passwordInput.value.trim() === '') {
                showError(passwordError, 'Password field cannot be empty.');
                isValid = false;
            }

            // Registration Confirm Password Validation
            const confirmPasswordInput = document.getElementById('confirmPassword');
            const confirmPasswordError = document.getElementById('confirmPasswordError');
            if (confirmPasswordInput && confirmPasswordError) {
                if (confirmPasswordInput.value !== passwordInput.value) {
                    showError(confirmPasswordError, 'Passwords do not match.');
                    isValid = false;
                }
            }

            // Terms Checkbox Validation (Register Page)
            const termsCheck = document.getElementById('termsCheck');
            const termsError = document.getElementById('termsError');
            if (termsCheck && termsError && !termsCheck.checked) {
                showError(termsError, 'You must accept the terms to continue.');
                isValid = false;
            }

            // Stop submission if form is invalid
            if (!isValid) {
                e.preventDefault();
                return;
            }

            // Show loading animation on valid submit button
            if (submitBtn) {
                setLoadingState(submitBtn, true);
            }
        });

        // Helper: Email Regex check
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

        // Helper: Show error message
        function showError(element, message) {
            if (element) {
                element.textContent = message;
                element.style.opacity = '1';
            }
        }

        // Helper: Clear error message
        function clearError(element) {
            if (element) {
                element.textContent = '';
                element.style.opacity = '0';
            }
        }

        // Helper: Set Button Loading State
        function setLoadingState(button, isLoading) {
            const btnText = button.querySelector('.btn-text');
            const btnIcon = button.querySelector('.btn-icon');

            if (isLoading) {
                button.disabled = true;
                if (btnText) btnText.textContent = 'Processing...';
                if (btnIcon) btnIcon.className = 'fa-solid fa-spinner fa-spin btn-icon';
            } else {
                button.disabled = false;
                if (btnText) btnText.textContent = 'Sign In';
                if (btnIcon) btnIcon.className = 'fa-solid fa-arrow-right btn-icon';
            }
        }
    }
});