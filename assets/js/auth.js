/**
 * Authentication Module
 * Handles Login, Registration, and mock session management
 */

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const errorAlert = document.getElementById('errorAlert');

    const showError = (message) => {
        if (errorAlert) {
            errorAlert.textContent = message;
            errorAlert.style.display = 'block';
            setTimeout(() => {
                errorAlert.style.display = 'none';
            }, 5000);
        }
    };

    // Check if already logged in and redirect to proper dashboard
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (user && (window.location.pathname.includes('login.html') || window.location.pathname.includes('register.html'))) {
        window.location.href = `${user.role}-dashboard.html`;
        return;
    }

    // Handle Login
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            const btn = loginForm.querySelector('button[type="submit"]');
            const originalText = btn.innerHTML;
            btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Authenticating...';
            btn.disabled = true;

            setTimeout(() => {
                const users = JSON.parse(localStorage.getItem('users')) || [];
                const foundUser = users.find(u => u.email === email && u.password === password);

                if (foundUser) {
                    localStorage.setItem('currentUser', JSON.stringify(foundUser));
                    window.location.href = `${foundUser.role}-dashboard.html`;
                } else {
                    showError('Invalid email or password. Please try again.');
                    btn.innerHTML = originalText;
                    btn.disabled = false;
                }
            }, 800); // Simulate network latency
        });
    }

    // Handle Registration with OTP flow
    if (registerForm) {
        const initBtn = document.getElementById('initRegisterBtn');
        const hiddenSubmitBtn = document.getElementById('hiddenSubmitBtn');
        const regFields = document.getElementById('registrationFields');
        const otpSection = document.getElementById('otpSection');
        let expectedOtp = '1234'; // Stub for testing

        // Stage 1: Validate and send OTP
        if (initBtn) {
            initBtn.addEventListener('click', () => {
                // Trigger native HTML5 validation
                if (!registerForm.checkValidity()) {
                    hiddenSubmitBtn.click(); // This forces the browser tooltips to show
                    return;
                }

                const email = document.getElementById('email').value;
                const users = JSON.parse(localStorage.getItem('users')) || [];

                if (users.find(u => u.email === email)) {
                    showError('Email is already registered!');
                    return;
                }

                // Simulate sending OTP
                const originalText = initBtn.innerHTML;
                initBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Sending OTP...';
                initBtn.disabled = true;

                setTimeout(() => {
                    // Hide fields, show OTP
                    Array.from(registerForm.elements).forEach(el => {
                        if (el.id !== 'otp1' && el.id !== 'otp2' && el.id !== 'otp3' && el.id !== 'otp4' && el.id !== 'verifyOtpBtn' && el.type !== 'submit') {
                            el.readOnly = true; // Lock inputs but keep data
                            if (el.type === 'checkbox' || el.type === 'select-one') el.disabled = true;
                        }
                    });

                    regFields.style.display = 'none';
                    otpSection.style.display = 'block';
                    document.getElementById('otp1').focus();

                    // Note for dev
                    console.log("Mock OTP generated: 1234. (Enter any 4 digits to pass for MVP)");

                }, 1000);
            });
        }

        // Stage 2: Verify OTP and Register
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // If OTP section isn't visible, this was a validation trigger, ignore it
            if (otpSection.style.display === 'none') return;

            const otpValue = document.getElementById('otp1').value +
                document.getElementById('otp2').value +
                document.getElementById('otp3').value +
                document.getElementById('otp4').value;

            if (otpValue.length < 4) {
                showError('Please enter the 4-digit OTP.');
                return;
            }

            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const role = document.getElementById('role').value;

            const verifyBtn = document.getElementById('verifyOtpBtn');
            const originalText = verifyBtn.innerHTML;
            verifyBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Verifying...';
            verifyBtn.disabled = true;

            setTimeout(() => {
                // In MVP, accept any 4 digit code for ease of testing, 
                // but theoretically check against expectedOtp

                const users = JSON.parse(localStorage.getItem('users')) || [];

                const newUser = {
                    id: Date.now(),
                    name,
                    email,
                    password,
                    role,
                    createdAt: new Date().toISOString()
                };

                if (role === 'rider') {
                    newUser.status = 'available';
                    newUser.earnings = 0;
                    newUser.deliveriesCompleted = 0;
                }

                users.push(newUser);
                localStorage.setItem('users', JSON.stringify(users));
                localStorage.setItem('currentUser', JSON.stringify(newUser));

                window.location.href = `${role}-dashboard.html`;
            }, 1000);
        });
    }
});

// Logout Helper
const logout = () => {
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
};
