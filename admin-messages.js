// Messages Management Functionality
let currentCategory = 'inbox';
let messages = JSON.parse(localStorage.getItem('adminMessages')) || {
    inbox: [],
    sent: [],
    drafts: []
};

document.addEventListener('DOMContentLoaded', () => {
    checkAdminAuth();
    setupEventListeners();
    loadMessages();
    updateUnreadCount();
});

function setupEventListeners() {
    // Compose button
    document.getElementById('composeBtn').addEventListener('click', () => {
        showModal('composeModal');
    });

    // Message categories
    document.querySelectorAll('.category').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.category').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.dataset.type;
            loadMessages();
        });
    });

    // Compose form
    document.getElementById('composeForm').addEventListener('submit', handleMessageSubmit);
}

function loadMessages() {
    const messagesList = document.getElementById('messagesList');
    messagesList.innerHTML = '';
    
    messages[currentCategory].forEach(message => {
        const messageElement = createMessageElement(message);
        messagesList.appendChild(messageElement);
    });
}

function createMessageElement(message) {
    const div = document.createElement('div');
    div.className = `message-item ${!message.read ? 'unread' : ''}`;
    div.innerHTML = `
        <div class="message-header">
            <span class="message-from">${message.to || message.from}</span>
            <span class="message-date">${formatDate(message.date)}</span>
        </div>
        <div class="message-subject">${message.subject}</div>
        <div class="message-preview">${message.body.substring(0, 100)}...</div>
    `;
    div.addEventListener('click', () => viewMessage(message));
    return div;
}

function handleMessageSubmit(e) {
    e.preventDefault();
    const recipients = Array.from(document.getElementById('messageRecipients').selectedOptions)
                           .map(option => option.value);
    const subject = document.getElementById('messageSubject').value;
    const body = document.getElementById('messageBody').value;

    const message = {
        id: Date.now(),
        to: recipients.join(', '),
        subject,
        body,
        date: new Date().toISOString(),
        read: true
    };

    // Add to sent messages
    messages.sent.unshift(message);
    localStorage.setItem('adminMessages', JSON.stringify(messages));

    // Send to students
    sendMessageToStudents(recipients, subject, body);

    // Clear form and close modal
    document.getElementById('composeForm').reset();
    hideModal('composeModal');
    showToast('Message sent successfully');

    // If we're in sent folder, refresh the view
    if (currentCategory === 'sent') {
        loadMessages();
    }
}

function sendMessageToStudents(recipients, subject, body) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const notification = {
        id: Date.now(),
        from: 'Admin',
        subject,
        body,
        date: new Date().toISOString(),
        read: false
    };

    users.forEach(user => {
        if (recipients.includes('all') || 
            recipients.includes(`year${user.year}`) || 
            recipients.includes(user.course)) {
            if (!user.notifications) user.notifications = [];
            user.notifications.unshift(notification);
        }
    });

    localStorage.setItem('users', JSON.stringify(users));
}

function saveDraft() {
    const subject = document.getElementById('messageSubject').value;
    const body = document.getElementById('messageBody').value;
    
    if (!subject && !body) return;

    const draft = {
        id: Date.now(),
        subject,
        body,
        date: new Date().toISOString(),
        isDraft: true
    };

    messages.drafts.unshift(draft);
    localStorage.setItem('adminMessages', JSON.stringify(messages));
    showToast('Draft saved');
}

function viewMessage(message) {
    const messageView = document.getElementById('messageView');
    messageView.innerHTML = `
        <div class="message-full">
            <div class="message-full-header">
                <h2>${message.subject}</h2>
                <div class="message-info">
                    <span>${message.to || message.from}</span>
                    <span>${formatDate(message.date)}</span>
                </div>
            </div>
            <div class="message-full-body">
                ${message.body}
            </div>
            <div class="message-actions">
                ${currentCategory === 'drafts' ? 
                    '<button onclick="editDraft(' + message.id + ')" class="action-btn">Edit Draft</button>' : 
                    '<button onclick="replyToMessage(' + message.id + ')" class="action-btn">Reply</button>'}
                <button onclick="deleteMessage(${message.id})" class="secondary-btn">Delete</button>
            </div>
        </div>
    `;

    if (!message.read) {
        message.read = true;
        localStorage.setItem('adminMessages', JSON.stringify(messages));
        updateUnreadCount();
    }
}

function updateUnreadCount() {
    const unreadCount = messages.inbox.filter(m => !m.read).length;
    document.querySelector('.category[data-type="inbox"] .badge').textContent = unreadCount;
}

// Helper Functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
}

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