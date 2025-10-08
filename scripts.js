// Initialize local storage
if (!localStorage.getItem('users')) {
    localStorage.setItem('users', JSON.stringify([]));
}

// Form toggle function
function toggleForm(formType) {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const buttons = document.querySelectorAll('.toggle-btn');
    
    buttons.forEach(btn => btn.classList.remove('active'));
    
    if (formType === 'login') {
        loginForm.classList.add('active');
        signupForm.classList.remove('active');
        buttons[0].classList.add('active');
    } else {
        signupForm.classList.add('active');
        loginForm.classList.remove('active');
        buttons[1].classList.add('active');
    }
}

// Form submission handlers
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');

    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            handleLogin(email, password);
        });
    }

    if (signupForm) {
        signupForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const email = document.getElementById('signupEmail').value;
            const password = document.getElementById('signupPassword').value;
            handleSignup(username, email, password);
        });
    }

    setupMobileMenu();
    setupTableScrolling();
});

// Login handler
function handleLogin(email, password) {
    try {
        // Validate inputs
        if (!email || !password) {
            alert('Please fill in all fields');
            return;
        }

        // Check for admin login
        if (email === 'admin@uni.edu' && password === 'admin123') {
            localStorage.setItem('currentUser', JSON.stringify({
                isAdmin: true,
                username: 'Admin'
            }));
            window.location.href = 'admin.html';
            return;
        }

        // Check for student login
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

        if (user) {
            localStorage.setItem('currentUser', JSON.stringify(user));
            window.location.href = 'dashboard.html';
        } else {
            alert('Invalid email or password');
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('An error occurred during login. Please try again.');
    }
}

// Signup handler
function handleSignup(username, email, password) {
    try {
        // Input validation
        if (!username || username.length < 3) {
            alert('Username must be at least 3 characters long');
            return;
        }
        if (!email || !email.includes('@')) {
            alert('Please enter a valid email address');
            return;
        }
        if (!password || password.length < 6) {
            alert('Password must be at least 6 characters long');
            return;
        }

        const users = JSON.parse(localStorage.getItem('users')) || [];
        
        // Check if email already exists
        if (users.some(user => user.email.toLowerCase() === email.toLowerCase())) {
            alert('Email already registered');
            return;
        }

        // Create new user object
        const newUser = {
            username: username.trim(),
            email: email.toLowerCase().trim(),
            password,
            studentId: 'STU' + Math.floor(100000 + Math.random() * 900000),
            courses: [],
            fees: {
                total: 12000,
                paid: 0,
                balance: 12000
            },
            results: [],
            notifications: []
        };

        // Add user to storage
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        
        alert('Registration successful! You can now login.');
        toggleForm('login');
    } catch (error) {
        console.error('Signup error:', error);
        alert('An error occurred during signup. Please try again.');
    }
}

// Mobile menu handling
function setupMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.querySelector('.sidebar');
    
    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });

        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 768 && 
                !e.target.closest('.sidebar') && 
                !e.target.closest('.menu-toggle') &&
                sidebar.classList.contains('active')) {
                sidebar.classList.remove('active');
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) {
                sidebar.classList.remove('active');
            }
        });
    }
}

function setupTableScrolling() {
    document.querySelectorAll('.table-container').forEach(addScrollIndicators);
}

function addScrollIndicators(container) {
    if (container.scrollWidth > container.clientWidth) {
        const scrollLeft = createScrollButton('left');
        const scrollRight = createScrollButton('right');
        
        container.appendChild(scrollLeft);
        container.appendChild(scrollRight);
        
        updateScrollIndicators(container, scrollLeft, scrollRight);
        container.addEventListener('scroll', () => {
            updateScrollIndicators(container, scrollLeft, scrollRight);
        });
    }
}

function createScrollButton(direction) {
    const button = document.createElement('button');
    button.className = `scroll-indicator scroll-${direction}`;
    button.innerHTML = `<i class="fas fa-chevron-${direction}"></i>`;
    
    button.addEventListener('click', () => {
        const scrollAmount = direction === 'left' ? -100 : 100;
        button.parentElement.scrollBy({
            left: scrollAmount,
            behavior: 'smooth'
        });
    });
    
    return button;
}

function updateScrollIndicators(container, leftBtn, rightBtn) {
    leftBtn.style.display = container.scrollLeft > 0 ? 'flex' : 'none';
    rightBtn.style.display = 
        container.scrollLeft < container.scrollWidth - container.clientWidth ? 
        'flex' : 'none';
}

// Utility function to validate email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}