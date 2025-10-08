// Student Management Functionality
let currentEditingId = null;

document.addEventListener('DOMContentLoaded', () => {
    checkAdminAuth();
    loadStudents();
    setupEventListeners();
});

function setupEventListeners() {
    // Search functionality
    document.getElementById('studentSearch').addEventListener('input', filterStudents);

    // Filters
    document.getElementById('courseFilter').addEventListener('change', filterStudents);
    document.getElementById('yearFilter').addEventListener('change', filterStudents);
    document.getElementById('statusFilter').addEventListener('change', filterStudents);

    // Add student button
    document.getElementById('addStudentBtn').addEventListener('click', () => {
        currentEditingId = null;
        document.getElementById('modalTitle').textContent = 'Add New Student';
        document.getElementById('studentForm').reset();
        showModal('studentModal');
    });

    // Form submission
    document.getElementById('studentForm').addEventListener('submit', handleStudentSubmit);
}

function loadStudents() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const tbody = document.getElementById('studentTableBody');
    tbody.innerHTML = '';

    users.forEach(user => {
        const row = createStudentRow(user);
        tbody.appendChild(row);
    });
}

function createStudentRow(user) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td>${user.studentId}</td>
        <td>${user.username}</td>
        <td>${user.course || 'Not assigned'}</td>
        <td>${user.year || 'N/A'}</td>
        <td><span class="status-badge ${user.status || 'active'}">${user.status || 'Active'}</span></td>
        <td>
            <button onclick="editStudent('${user.studentId}')" class="action-icon">
                <i class="fas fa-edit"></i>
            </button>
            <button onclick="deleteStudent('${user.studentId}')" class="action-icon">
                <i class="fas fa-trash"></i>
            </button>
        </td>
    `;
    return tr;
}

function handleStudentSubmit(e) {
    e.preventDefault();
    const formData = {
        username: document.getElementById('studentName').value,
        email: document.getElementById('studentEmail').value,
        course: document.getElementById('studentCourse').value,
        year: document.getElementById('studentYear').value,
        status: document.getElementById('studentStatus').value
    };

    let users = JSON.parse(localStorage.getItem('users')) || [];

    if (currentEditingId) {
        // Update existing student
        users = users.map(user => {
            if (user.studentId === currentEditingId) {
                return { ...user, ...formData };
            }
            return user;
        });
        showToast('Student updated successfully');
    } else {
        // Add new student
        const newStudent = {
            ...formData,
            studentId: 'STU' + Math.floor(100000 + Math.random() * 900000),
            password: 'password123', // In production, generate a secure password
            notifications: []
        };
        users.push(newStudent);
        showToast('Student added successfully');
    }

    localStorage.setItem('users', JSON.stringify(users));
    hideModal('studentModal');
    loadStudents();
}

function editStudent(studentId) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const student = users.find(u => u.studentId === studentId);
    if (!student) return;

    currentEditingId = studentId;
    document.getElementById('modalTitle').textContent = 'Edit Student';
    document.getElementById('studentName').value = student.username;
    document.getElementById('studentEmail').value = student.email;
    document.getElementById('studentCourse').value = student.course || '';
    document.getElementById('studentYear').value = student.year || '1';
    document.getElementById('studentStatus').value = student.status || 'active';

    showModal('studentModal');
}

function deleteStudent(studentId) {
    if (!confirm('Are you sure you want to delete this student?')) return;

    let users = JSON.parse(localStorage.getItem('users')) || [];
    users = users.filter(u => u.studentId !== studentId);
    localStorage.setItem('users', JSON.stringify(users));
    loadStudents();
    showToast('Student deleted successfully');
}

function filterStudents() {
    const searchTerm = document.getElementById('studentSearch').value.toLowerCase();
    const courseFilter = document.getElementById('courseFilter').value;
    const yearFilter = document.getElementById('yearFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;

    const users = JSON.parse(localStorage.getItem('users')) || [];
    const tbody = document.getElementById('studentTableBody');
    tbody.innerHTML = '';

    users.filter(user => {
        const matchesSearch = user.username.toLowerCase().includes(searchTerm) ||
                            user.studentId.toLowerCase().includes(searchTerm);
        const matchesCourse = !courseFilter || user.course === courseFilter;
        const matchesYear = !yearFilter || user.year === yearFilter;
        const matchesStatus = !statusFilter || user.status === statusFilter;

        return matchesSearch && matchesCourse && matchesYear && matchesStatus;
    }).forEach(user => {
        const row = createStudentRow(user);
        tbody.appendChild(row);
    });
}

// UI Helper Functions
function showModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function hideModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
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

function checkAdminAuth() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser || !currentUser.isAdmin) {
        window.location.href = 'index.html';
    }
}