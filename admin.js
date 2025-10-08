// Check admin authentication
function checkAdminAuth() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser || !currentUser.isAdmin) {
        window.location.href = 'index.html';
    }
}

// Admin Dashboard Functionality

// Initialize admin dashboard
document.addEventListener('DOMContentLoaded', () => {
    checkAdminAuth();
    loadStudents();
    setupEventListeners();
    loadSettings();
    loadDashboardStats();
    loadRecentActivity();
    setupNotifications();
});

// Setup all event listeners
function setupEventListeners() {
    // Quick action buttons
    document.getElementById('addStudentBtn').addEventListener('click', showAddStudentModal);
    document.getElementById('sendMessageBtn').addEventListener('click', () => showSection('message-center'));
    document.getElementById('uploadTimetableBtn').addEventListener('click', () => showModal('timetableModal'));
    document.getElementById('sendNotificationBtn').addEventListener('click', showNotificationModal);
    
    // Settings
    document.querySelector('a[href="#settings"]').addEventListener('click', (e) => {
        e.preventDefault();
        showModal('settingsModal');
    });

    // Forms
    document.getElementById('settingsForm').addEventListener('submit', handleSettingsSubmit);
    document.getElementById('timetableForm').addEventListener('submit', handleTimetableUpload);
    document.querySelector('.message-compose .send-btn').addEventListener('click', handleMessageSend);
    document.getElementById('notificationForm').addEventListener('submit', handleNotificationSubmit);

    // Close modals on outside click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) hideModal(modal.id);
        });
    });
}

// Message Center Functions
function handleMessageSend(e) {
    e.preventDefault();
    const recipient = document.getElementById('messageRecipient').value;
    const subject = document.querySelector('input[placeholder="Message Subject"]').value;
    const message = document.querySelector('textarea').value;

    if (!recipient || !subject || !message) {
        showToast('Please fill all message fields', 'error');
        return;
    }

    // Get stored users
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    // Create notification object
    const notification = {
        id: Date.now(),
        subject,
        message,
        sender: 'Admin',
        date: new Date().toISOString(),
        read: false
    };

    // Filter recipients based on selection
    users.forEach(user => {
        if (recipient === 'all' || 
            (recipient === 'year1' && user.year === 1) ||
            (recipient === 'year2' && user.year === 2)) {
            if (!user.notifications) user.notifications = [];
            user.notifications.push(notification);
        }
    });

    // Save updated users
    localStorage.setItem('users', JSON.stringify(users));
    
    // Clear form and show success message
    clearMessageForm();
    showToast('Message sent successfully!');
}

// Timetable Functions
function handleTimetableUpload(e) {
    e.preventDefault();
    const year = document.getElementById('timetableYear').value;
    const semester = document.getElementById('timetableSemester').value;
    const course = document.getElementById('timetableCourse').value;
    const file = document.getElementById('timetableFile').files[0];

    if (!file) {
        showToast('Please select a file', 'error');
        return;
    }

    // In a real application, you would upload the file to a server here
    // For demo, we'll store the file information in localStorage
    const timetables = JSON.parse(localStorage.getItem('timetables')) || [];
    timetables.push({
        year,
        semester,
        course,
        filename: file.name,
        uploadDate: new Date().toISOString()
    });
    
    localStorage.setItem('timetables', JSON.stringify(timetables));
    
    // Update the upload list
    updateUploadList(file);
    
    // Hide modal and show success message
    hideModal('timetableModal');
    showToast('Timetable uploaded successfully!');
}

// Settings Functions
function loadSettings() {
    const settings = JSON.parse(localStorage.getItem('adminSettings')) || {
        academicYear: '2023/2024',
        semester: '1',
        emailNotifications: true
    };

    document.getElementById('academicYear').value = settings.academicYear;
    document.getElementById('semester').value = settings.semester;
    document.getElementById('emailNotifications').checked = settings.emailNotifications;
}

function handleSettingsSubmit(e) {
    e.preventDefault();
    const settings = {
        academicYear: document.getElementById('academicYear').value,
        semester: document.getElementById('semester').value,
        emailNotifications: document.getElementById('emailNotifications').checked
    };

    localStorage.setItem('adminSettings', JSON.stringify(settings));
    hideModal('settingsModal');
    showToast('Settings saved successfully!');
}

// Load and display students
function loadStudents() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const tbody = document.querySelector('.student-table tbody');
    tbody.innerHTML = '';

    users.forEach(user => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${user.studentId}</td>
            <td>${user.username}</td>
            <td>${user.course || 'Not assigned'}</td>
            <td>${user.status || 'Active'}</td>
            <td>
                <button onclick="editStudent('${user.studentId}')" class="action-icon"><i class="fas fa-edit"></i></button>
                <button onclick="deleteStudent('${user.studentId}')" class="action-icon"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Student management
function editStudent(studentId) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.studentId === studentId);
    if (!user) return;

    const newName = prompt('Enter new name:', user.username);
    if (newName && newName !== user.username) {
        user.username = newName;
        localStorage.setItem('users', JSON.stringify(users));
        loadStudents();
    }
}

function deleteStudent(studentId) {
    if (!confirm('Are you sure you want to delete this student?')) return;
    
    let users = JSON.parse(localStorage.getItem('users')) || [];
    users = users.filter(u => u.studentId !== studentId);
    localStorage.setItem('users', JSON.stringify(users));
    loadStudents();
}

// Search functionality
function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase();
    const rows = document.querySelectorAll('.student-table tbody tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

// Dashboard Functions
function loadDashboardStats() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const students = users.filter(user => !user.isAdmin);
    
    // Update stats
    document.getElementById('totalStudents').textContent = students.length;
    document.getElementById('activeCourses').textContent = '3'; // CS, ENG, BUS
    
    // Count unread messages
    const messages = countUnreadMessages();
    document.getElementById('newMessages').textContent = messages;
    
    // Count active notifications
    const notifications = countActiveNotifications();
    document.getElementById('activeNotifications').textContent = notifications;
    updateNotificationBadge(notifications);
}

function countUnreadMessages() {
    const messages = JSON.parse(localStorage.getItem('messages')) || [];
    return messages.filter(msg => !msg.read && msg.to === 'admin').length;
}

function countActiveNotifications() {
    const notifications = JSON.parse(localStorage.getItem('adminNotifications')) || [];
    return notifications.filter(n => !n.sent).length;
}

function updateNotificationBadge(count) {
    const badge = document.querySelector('.notification-count');
    badge.textContent = count;
    badge.style.display = count > 0 ? 'block' : 'none';
}

function loadRecentActivity() {
    const activityList = document.getElementById('activityList');
    const activities = getRecentActivities();
    
    activityList.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon" style="background: ${getActivityColor(activity.type)}">
                <i class="${getActivityIcon(activity.type)}"></i>
            </div>
            <div class="activity-details">
                <p>${activity.description}</p>
                <small>${formatTimestamp(activity.timestamp)}</small>
            </div>
        </div>
    `).join('');
}

function getRecentActivities() {
    // Combine different types of activities
    const activities = [];
    
    // Add student registrations
    const users = JSON.parse(localStorage.getItem('users')) || [];
    users.filter(u => !u.isAdmin).forEach(user => {
        activities.push({
            type: 'registration',
            description: `New student registered: ${user.name}`,
            timestamp: user.registeredAt
        });
    });
    
    // Add timetable updates
    const timetables = JSON.parse(localStorage.getItem('publishedTimetables')) || {};
    Object.entries(timetables).forEach(([key, timetable]) => {
        activities.push({
            type: 'timetable',
            description: `Timetable published for ${timetable.course} Year ${timetable.year}`,
            timestamp: timetable.publishedDate
        });
    });
    
    // Sort by timestamp and get last 5
    return activities
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 5);
}

function getActivityColor(type) {
    const colors = {
        registration: '#6366f1',
        timetable: '#22c55e',
        message: '#f59e0b',
        notification: '#ef4444'
    };
    return colors[type] || '#64748b';
}

function getActivityIcon(type) {
    const icons = {
        registration: 'fas fa-user-plus',
        timetable: 'fas fa-calendar-check',
        message: 'fas fa-envelope',
        notification: 'fas fa-bell'
    };
    return icons[type] || 'fas fa-info-circle';
}

function formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
}

function showNotificationModal() {
    const modal = document.getElementById('notificationModal');
    modal.classList.add('active');
}

function hideModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Handle notification form submission
function handleNotificationSubmit(e) {
    e.preventDefault();
    
    const notification = {
        title: document.getElementById('notificationTitle').value,
        message: document.getElementById('notificationMessage').value,
        target: document.getElementById('notificationTarget').value,
        timestamp: new Date().toISOString(),
        sent: false
    };
    
    // Save notification
    const notifications = JSON.parse(localStorage.getItem('adminNotifications')) || [];
    notifications.unshift(notification);
    localStorage.setItem('adminNotifications', JSON.stringify(notifications));
    
    // Update UI
    loadDashboardStats();
    hideModal('notificationModal');
    
    // Show success message
    showToast('Notification created successfully');
}

// UI Helper Functions
function showModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function hideModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function showSection(sectionClass) {
    const sections = document.querySelectorAll('.admin-grid > section');
    sections.forEach(section => {
        section.style.display = section.classList.contains(sectionClass) ? 'block' : 'none';
    });
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('show');
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }, 100);
}

function clearMessageForm() {
    document.getElementById('messageRecipient').value = '';
    document.querySelector('input[placeholder="Message Subject"]').value = '';
    document.querySelector('textarea').value = '';
}

function updateUploadList(file) {
    const uploadList = document.querySelector('.upload-list ul');
    const li = document.createElement('li');
    li.innerHTML = `
        <i class="fas fa-file-${getFileIcon(file.name)}"></i>
        <span>${file.name}</span>
        <span class="upload-date">Just now</span>
    `;
    uploadList.insertBefore(li, uploadList.firstChild);
}

function getFileIcon(filename) {
    const ext = filename.split('.').pop().toLowerCase();
    const icons = {
        pdf: 'pdf',
        xlsx: 'excel',
        xls: 'excel',
        doc: 'word',
        docx: 'word'
    };
    return icons[ext] || 'alt';
}

// Load existing data
loadSettings();