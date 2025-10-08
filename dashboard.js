// Check authentication and load user data
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadUserData();
    setupEventListeners();
    loadNotifications();
});

function checkAuth() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser || currentUser.isAdmin) {
        window.location.href = 'index.html';
    }
    return currentUser;
}

function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = e.target.closest('a').getAttribute('href').substring(1);
            showSection(section);
        });
    });

    // Notification bell
    document.querySelector('.notification-bell').addEventListener('click', showNotifications);

    // Logout
    document.querySelector('.logout-btn').addEventListener('click', () => {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    });
}

function loadUserData() {
    const user = checkAuth();
    
    // Update profile section
    document.getElementById('studentName').textContent = user.username;
    document.getElementById('studentId').textContent = `ID: ${user.studentId}`;

    // Load courses
    loadCourses(user);
    
    // Load timetable
    loadTimetable(user);
    
    // Load results
    loadResults(user);
    
    // Load fees
    loadFees(user);
}

function loadCourses(user) {
    const coursesGrid = document.querySelector('.courses-grid');
    coursesGrid.innerHTML = '';

    // Get published timetables to extract course information
    const publishedTimetables = JSON.parse(localStorage.getItem('publishedTimetables')) || {};
    const userTimetableKey = Object.keys(publishedTimetables).find(key => 
        key.includes(user.course) && key.includes(user.year)
    );

    if (userTimetableKey) {
        const timetable = publishedTimetables[userTimetableKey];
        const courses = new Set();
        
        // Extract unique courses from timetable
        Object.values(timetable.schedule).forEach(classInfo => {
            courses.add({
                name: classInfo.name,
                lecturer: classInfo.lecturer,
                progress: Math.floor(Math.random() * 30) + 70 // Demo progress
            });
        });

        courses.forEach(course => {
            const courseCard = document.createElement('div');
            courseCard.className = 'course-card';
            courseCard.innerHTML = `
                <div class="course-header">
                    <h3>${course.name}</h3>
                    <span class="progress">${course.progress}%</span>
                </div>
                <p>${course.lecturer}</p>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${course.progress}%"></div>
                </div>
            `;
            coursesGrid.appendChild(courseCard);
        });
    }
}

function loadTimetable(user) {
    const timetableSection = document.querySelector('.timetable');
    timetableSection.innerHTML = '';

    // Get published timetables
    const publishedTimetables = JSON.parse(localStorage.getItem('publishedTimetables')) || {};
    const userTimetableKey = Object.keys(publishedTimetables).find(key => 
        key.includes(user.course) && key.includes(user.year)
    );

    if (userTimetableKey) {
        const timetable = publishedTimetables[userTimetableKey];
        const today = new Date().getDay(); // 0 = Sunday, 1 = Monday, etc.
        
        // Filter today's classes
        Object.entries(timetable.schedule).forEach(([key, classInfo]) => {
            const [_, colIndex] = key.split(',');
            if (parseInt(colIndex) === today) { // Match day of week
                const scheduleItem = document.createElement('div');
                scheduleItem.className = 'schedule-item';
                scheduleItem.innerHTML = `
                    <span class="time">${classInfo.time}</span>
                    <div class="class-info">
                        <h4>${classInfo.name}</h4>
                        <p>Room: ${classInfo.room}</p>
                        <p>Lecturer: ${classInfo.lecturer}</p>
                    </div>
                `;
                timetableSection.appendChild(scheduleItem);
            }
        });
    }
}

function loadResults(user) {
    const resultsTable = document.querySelector('.results-table tbody');
    resultsTable.innerHTML = '';

    // In a real application, this would come from a database
    // For demo, we'll create some sample results
    const results = [
        { course: 'Computer Science 101', grade: 'A', status: 'Passed' },
        { course: 'Mathematics 201', grade: 'B+', status: 'Passed' },
        { course: 'Physics 101', grade: 'A-', status: 'Passed' }
    ];

    results.forEach(result => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${result.course}</td>
            <td>${result.grade}</td>
            <td>${result.status}</td>
        `;
        resultsTable.appendChild(row);
    });
}

function loadFees(user) {
    const feeSummary = document.querySelector('.fee-summary');
    if (user.fees) {
        feeSummary.innerHTML = `
            <div class="fee-item">
                <span>Total Fees</span>
                <span class="amount">$${user.fees.total}</span>
            </div>
            <div class="fee-item">
                <span>Paid</span>
                <span class="amount paid">$${user.fees.paid}</span>
            </div>
            <div class="fee-item">
                <span>Balance</span>
                <span class="amount pending">$${user.fees.balance}</span>
            </div>
        `;
    }
}

function loadNotifications() {
    const user = checkAuth();
    const notificationCount = document.querySelector('.notification-count');
    
    if (user.notifications) {
        const unreadCount = user.notifications.filter(n => !n.read).length;
        notificationCount.textContent = unreadCount;
    }
}

function showNotifications() {
    const user = checkAuth();
    if (!user.notifications) user.notifications = [];

    // Create notifications modal if it doesn't exist
    let modal = document.getElementById('notificationsModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'notificationsModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Notifications</h2>
                    <button class="close-btn" onclick="hideModal('notificationsModal')">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="notifications-list"></div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    // Update notifications list
    const notificationsList = modal.querySelector('.notifications-list');
    notificationsList.innerHTML = '';

    user.notifications.forEach(notification => {
        const notificationEl = document.createElement('div');
        notificationEl.className = `notification-item ${notification.read ? '' : 'unread'}`;
        notificationEl.innerHTML = `
            <div class="notification-header">
                <span class="notification-title">${notification.subject}</span>
                <span class="notification-date">${new Date(notification.date).toLocaleDateString()}</span>
            </div>
            <div class="notification-body">${notification.body}</div>
        `;
        notificationsList.appendChild(notificationEl);

        // Mark as read when clicked
        notificationEl.addEventListener('click', () => {
            notification.read = true;
            notificationEl.classList.remove('unread');
            updateNotifications(user);
        });
    });

    showModal('notificationsModal');
}

function updateNotifications(user) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.studentId === user.studentId);
    if (userIndex !== -1) {
        users[userIndex].notifications = user.notifications;
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('currentUser', JSON.stringify(user));
        loadNotifications();
    }
}

function showSection(sectionId) {
    document.querySelectorAll('.nav-links li').forEach(li => li.classList.remove('active'));
    document.querySelector(`a[href="#${sectionId}"]`).parentElement.classList.add('active');
    
    document.querySelectorAll('.dashboard-grid > section').forEach(section => {
        section.style.display = section.classList.contains(`${sectionId}-section`) ? 'block' : 'none';
    });
}

function showModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function hideModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Initial load of overview section
showSection('overview');