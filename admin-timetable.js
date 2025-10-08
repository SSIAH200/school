class TimetableManager {
    constructor() {
        this.currentTimetable = null;
        this.selectedCell = null;
        this.history = [];
        this.timeSlots = [];
        this.startHour = 8;  // 8 AM
        this.endHour = 18;   // 6 PM
        this.isMobile = window.innerWidth <= 768;
        this.templates = {
            cs_y1_s1: {
                name: 'CS Year 1 - Semester 1',
                schedule: {}
            }
        };
        this.days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
        this.setupEventListeners();
        this.checkAuth();
        this.generateTimeSlots();
    }

    setupEventListeners() {
        // Mobile menu toggle
        const menuToggle = document.getElementById('menuToggle');
        const sidebar = document.querySelector('.sidebar');
        if (menuToggle) {
            menuToggle.addEventListener('click', () => {
                sidebar.classList.toggle('active');
            });

            // Close sidebar when clicking outside
            document.addEventListener('click', (e) => {
                if (this.isMobile && 
                    !e.target.closest('.sidebar') && 
                    !e.target.closest('.menu-toggle') &&
                    sidebar.classList.contains('active')) {
                    sidebar.classList.remove('active');
                }
            });
        }

        // Handle window resize
        window.addEventListener('resize', () => {
            this.isMobile = window.innerWidth <= 768;
            if (!this.isMobile) {
                sidebar.classList.remove('active');
            }
        });

        // Add horizontal scroll indicators for timetable
        const timetableContainer = document.querySelector('.timetable-container');
        if (timetableContainer) {
            this.setupScrollIndicators(timetableContainer);
        }

        // Filter changes
        document.getElementById('courseTimetableFilter').addEventListener('change', () => this.handleFilterChange());
        document.getElementById('yearTimetableFilter').addEventListener('change', () => this.handleFilterChange());
        document.getElementById('semesterFilter').addEventListener('change', () => this.handleFilterChange());

        // Action buttons
        document.getElementById('createTimetableBtn').addEventListener('click', () => this.createNewTimetable());
        document.getElementById('saveTimetableBtn').addEventListener('click', () => this.saveTimetable());
        document.getElementById('publishTimetableBtn').addEventListener('click', () => this.publishTimetable());
        document.getElementById('downloadTimetableBtn').addEventListener('click', () => this.downloadTimetable());
        document.getElementById('viewHistoryBtn').addEventListener('click', () => this.showHistoryModal());
        document.getElementById('importBtn').addEventListener('click', () => this.showImportModal());

        // Form handlers
        document.getElementById('classForm').addEventListener('submit', (e) => this.handleClassSubmit(e));
        this.setupFormPreviewHandlers();

        // Grid click handler
        document.getElementById('timetableGrid').addEventListener('click', (e) => this.handleCellClick(e));

        // Import handlers
        document.getElementById('importFile').addEventListener('change', (e) => this.handleFileImport(e));
        document.getElementById('templateSelect').addEventListener('change', (e) => this.handleTemplateSelect(e));
    }

    setupFormPreviewHandlers() {
        const previewHandlers = {
            'className': (value) => {
                document.querySelector('.preview-title').textContent = value || 'Course Name';
            },
            'lecturerName': (value) => {
                document.querySelector('.preview-lecturer').textContent = value || '-';
            },
            'roomNumber': (value) => {
                document.querySelector('.preview-room').textContent = value || '-';
            },
            'classColor': (value) => {
                document.querySelector('.preview-header').style.backgroundColor = value;
            },
            'classDuration': (value) => {
                document.getElementById('selectedDuration').textContent = `${value} hour(s)`;
                this.checkTimeConflicts();
            },
            'classNotes': (value) => {
                document.querySelector('.preview-notes').textContent = value;
            }
        };

        // Setup live preview handlers
        Object.entries(previewHandlers).forEach(([id, handler]) => {
            const element = document.getElementById(id);
            if (element) {
                element.addEventListener('input', (e) => handler(e.target.value));
            }
        });
    }

    generateTimeSlots() {
        const tbody = document.querySelector('#timetableGrid tbody');
        tbody.innerHTML = '';

        const startTime = 8; // 8 AM
        const endTime = 18; // 6 PM

        for (let hour = startTime; hour < endTime; hour++) {
            const tr = document.createElement('tr');
            const timeString = this.formatHourToTime(hour);
            tr.innerHTML = `
                <td class="time-slot-header">${timeString}</td>
                ${Array(5).fill().map(() => '<td class="time-slot"></td>').join('')}
            `;
            tbody.appendChild(tr);
            this.timeSlots.push({ hour, displayTime: timeString });
        }
    }

    parseTimeToHour(timeString) {
        const [time, period] = timeString.split(' ');
        let [hour] = time.split(':').map(Number);
        if (period === 'PM' && hour !== 12) hour += 12;
        if (period === 'AM' && hour === 12) hour = 0;
        return hour;
    }

    formatHourToTime(hour) {
        const period = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
        return `${displayHour}:00 ${period}`;
    }
    constructor() {
        this.currentTimetable = null;
        this.selectedCell = null;
        this.history = [];
        this.timeSlots = [];
        this.startHour = 8;  // 8 AM
        this.endHour = 18;   // 6 PM
        this.isMobile = window.innerWidth <= 768;
        this.templates = {
            cs_y1_s1: {
                name: 'CS Year 1 - Semester 1',
                schedule: {}
            }
        };
        this.days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
        this.setupEventListeners();
        this.checkAuth();
        this.generateTimeSlots();
    }

    setupEventListeners() {
        // Mobile menu toggle
        const menuToggle = document.getElementById('menuToggle');
        const sidebar = document.querySelector('.sidebar');
        if (menuToggle) {
            menuToggle.addEventListener('click', () => {
                sidebar.classList.toggle('active');
            });

            // Close sidebar when clicking outside
            document.addEventListener('click', (e) => {
                if (this.isMobile && 
                    !e.target.closest('.sidebar') && 
                    !e.target.closest('.menu-toggle') &&
                    sidebar.classList.contains('active')) {
                    sidebar.classList.remove('active');
                }
            });
        }

        // Handle window resize
        window.addEventListener('resize', () => {
            this.isMobile = window.innerWidth <= 768;
            if (!this.isMobile) {
                sidebar.classList.remove('active');
            }
        });

        // Add horizontal scroll indicators for timetable
        const timetableContainer = document.querySelector('.timetable-container');
        if (timetableContainer) {
            this.setupScrollIndicators(timetableContainer);
        }

        // Filter changes
        document.getElementById('courseTimetableFilter').addEventListener('change', () => this.handleFilterChange());
        document.getElementById('yearTimetableFilter').addEventListener('change', () => this.handleFilterChange());
        document.getElementById('semesterFilter').addEventListener('change', () => this.handleFilterChange());

        // Action buttons
        document.getElementById('createTimetableBtn').addEventListener('click', () => this.createNewTimetable());
        document.getElementById('saveTimetableBtn').addEventListener('click', () => this.saveTimetable());
        document.getElementById('publishTimetableBtn').addEventListener('click', () => this.publishTimetable());
        document.getElementById('downloadTimetableBtn').addEventListener('click', () => this.downloadTimetable());
        document.getElementById('viewHistoryBtn').addEventListener('click', () => this.showHistoryModal());
        document.getElementById('importBtn').addEventListener('click', () => this.showImportModal());

        // Form handlers
        document.getElementById('classForm').addEventListener('submit', (e) => this.handleClassSubmit(e));
        this.setupFormPreviewHandlers();

        // Grid click handler
        document.getElementById('timetableGrid').addEventListener('click', (e) => this.handleCellClick(e));

        // Import handlers
        document.getElementById('importFile').addEventListener('change', (e) => this.handleFileImport(e));
        document.getElementById('templateSelect').addEventListener('change', (e) => this.handleTemplateSelect(e));
    }

    setupFormPreviewHandlers() {
        const previewHandlers = {
            'className': (value) => {
                document.querySelector('.preview-title').textContent = value || 'Course Name';
            },
            'lecturerName': (value) => {
                document.querySelector('.preview-lecturer').textContent = value || '-';
            },
            'roomNumber': (value) => {
                document.querySelector('.preview-room').textContent = value || '-';
            },
            'classColor': (value) => {
                document.querySelector('.preview-header').style.backgroundColor = value;
            },
            'classDuration': (value) => {
                document.getElementById('selectedDuration').textContent = `${value} hour(s)`;
                this.checkTimeConflicts();
            },
            'classNotes': (value) => {
                document.querySelector('.preview-notes').textContent = value;
            }
        };

        // Setup live preview handlers
        Object.entries(previewHandlers).forEach(([id, handler]) => {
            const element = document.getElementById(id);
            if (element) {
                element.addEventListener('input', (e) => handler(e.target.value));
            }
        });
    }

    generateTimeSlots() {
        const tbody = document.querySelector('#timetableGrid tbody');
        tbody.innerHTML = '';

        const startTime = 8; // 8 AM
        const endTime = 18; // 6 PM

        for (let hour = startTime; hour < endTime; hour++) {
            const tr = document.createElement('tr');
            const timeString = this.formatHourToTime(hour);
            tr.innerHTML = `
                <td class="time-slot-header">${timeString}</td>
                ${Array(5).fill().map(() => '<td class="time-slot"></td>').join('')}
            `;
            tbody.appendChild(tr);
            this.timeSlots.push({ hour, displayTime: timeString });
        }
    }

    parseTimeToHour(timeString) {
        const [time, period] = timeString.split(' ');
        let [hour] = time.split(':').map(Number);
        if (period === 'PM' && hour !== 12) hour += 12;
        if (period === 'AM' && hour === 12) hour = 0;
        return hour;
    }

    formatHourToTime(hour) {
        const period = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
        return `${displayHour}:00 ${period}`;
    }

    handleCellClick(e) {
        const cell = e.target.closest('td');
        if (!cell || cell.cellIndex === 0 || cell.classList.contains('occupied')) return;

        const filters = this.getSelectedFilters();
        if (!filters.course || !filters.year || !filters.semester) {
            this.showToast('Please select course, year and semester first', 'error');
            return;
        }

        if (!this.currentTimetable) {
            this.createNewTimetable();
        }

        const row = cell.parentElement;
        const timeString = row.cells[0].textContent;
        const hour = this.parseTimeToHour(timeString);
        const dayIndex = cell.cellIndex - 1; // Subtract 1 to account for time column
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

        this.selectedCell = {
            rowIndex: row.rowIndex,
            colIndex: cell.cellIndex,
            time: timeString,
            hour: hour,
            day: days[dayIndex],
            dayIndex: dayIndex
        };

        this.showClassModal();
    }

    showClassModal() {
        const form = document.getElementById('classForm');
        form.reset();
        
        // Update time slot info
        document.getElementById('selectedDay').textContent = this.selectedCell.day;
        document.getElementById('selectedTime').textContent = this.selectedCell.time;
        document.getElementById('selectedDuration').textContent = '1 hour';
        
        // Reset preview
        this.updatePreview({});
        
        // Reset conflict warning
        document.getElementById('timeConflictWarning').style.display = 'none';
        
        this.showModal('classModal');
    }

    updatePreview(classInfo = {}) {
        const preview = {
            title: classInfo.name || 'Course Name',
            lecturer: classInfo.lecturer || '-',
            room: classInfo.room || '-',
            time: `${classInfo.time || '-'} (${classInfo.duration || 1} hr)`,
            color: classInfo.color || '#4a90e2',
            notes: classInfo.notes || ''
        };

        document.querySelector('.preview-title').textContent = preview.title;
        document.querySelector('.preview-lecturer').textContent = preview.lecturer;
        document.querySelector('.preview-room').textContent = preview.room;
        document.querySelector('.preview-time').textContent = preview.time;
        document.querySelector('.preview-header').style.backgroundColor = preview.color;
        document.querySelector('.preview-notes').textContent = preview.notes;
    }

    handleClassSubmit(e) {
        e.preventDefault();
        
        if (!this.selectedCell || !this.currentTimetable) return;

        const startRow = this.selectedCell.rowIndex;
        const duration = parseInt(document.getElementById('classDuration').value);
        
        // Check if class would extend beyond timetable hours
        if (startRow + duration > this.timeSlots.length) {
            this.showToast('Class duration exceeds timetable hours', 'error');
            return;
        }

        // Check for conflicts across all affected time slots
        if (this.hasTimeConflict(startRow, this.selectedCell.colIndex, duration)) {
            this.showToast('Time slot conflict detected', 'error');
            return;
        }

        const classInfo = {
            name: document.getElementById('className').value,
            lecturer: document.getElementById('lecturerName').value,
            room: document.getElementById('roomNumber').value,
            duration: duration,
            color: document.getElementById('classColor').value,
            notes: document.getElementById('classNotes').value || '',
            time: this.selectedCell.time,
            startHour: this.startHour + startRow - 1,
            day: this.days[this.selectedCell.colIndex - 1],
            isMainSlot: true
        };

        // Add class to each hour slot it occupies
        for (let i = 0; i < duration; i++) {
            const hour = this.selectedCell.hour + i;
            const rowIndex = this.timeSlots.findIndex(slot => slot.hour === hour) + 1;
            const key = `${rowIndex},${this.selectedCell.colIndex}`;
            this.currentTimetable.schedule[key] = classInfo;
        }

        this.displayTimetable();
        this.hideModal('classModal');
        this.showToast('Class added successfully');
        this.enableActionButtons();
    }

    hasTimeConflict(rowIndex, colIndex, duration) {
        const hour = this.parseTimeToHour(document.querySelector(`#timetableGrid tbody tr:nth-child(${rowIndex + 1}) td:first-child`).textContent);
        
        // Check each hour slot for the duration
        for (let i = 0; i < duration; i++) {
            const checkHour = hour + i;
            const checkRow = this.timeSlots.findIndex(slot => slot.hour === checkHour) + 1;
            const key = `${checkRow},${colIndex}`;
            
            if (this.currentTimetable.schedule[key]) {
                return true;
            }
        }
        return false;
    }

    createNewTimetable() {
        const filters = this.getSelectedFilters();
        if (!filters.course || !filters.year || !filters.semester) {
            this.showToast('Please select course, year and semester', 'error');
            return;
        }

        this.currentTimetable = {
            course: filters.course,
            year: filters.year,
            semester: filters.semester,
            schedule: {},
            lastModified: new Date().toISOString(),
            version: 1
        };

        this.clearTimetable();
        this.updateTimetableInfo();
        this.showToast('New timetable created');
    }

    saveTimetable() {
        if (!this.currentTimetable) {
            this.showToast('No timetable to save', 'error');
            return;
        }

        this.currentTimetable.lastModified = new Date().toISOString();
        this.currentTimetable.version += 1;
        
        const timetableKey = this.getTimetableKey();
        localStorage.setItem(timetableKey, JSON.stringify(this.currentTimetable));
        
        this.addToHistory('save', { version: this.currentTimetable.version });
        this.showToast('Timetable saved successfully');
    }

    publishTimetable() {
        if (!this.currentTimetable || Object.keys(this.currentTimetable.schedule).length === 0) {
            this.showToast('Cannot publish empty timetable', 'error');
            return;
        }

        const publishedTimetables = JSON.parse(localStorage.getItem('publishedTimetables')) || {};
        const timetableKey = this.getTimetableKey();
        
        publishedTimetables[timetableKey] = {
            ...this.currentTimetable,
            publishedDate: new Date().toISOString()
        };

        localStorage.setItem('publishedTimetables', JSON.stringify(publishedTimetables));
        this.notifyStudentsAboutTimetable();
        this.addToHistory('publish', { version: this.currentTimetable.version });
        this.showToast('Timetable published successfully');
    }

    notifyStudentsAboutTimetable() {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const notification = {
            id: Date.now(),
            type: 'timetable',
            subject: 'New Timetable Published',
            body: `A new timetable has been published for ${this.currentTimetable.course} Year ${this.currentTimetable.year} - ${this.currentTimetable.semester === '1' ? 'First' : 'Second'} Semester`,
            date: new Date().toISOString(),
            read: false
        };

        users.forEach(user => {
            if (user.course === this.currentTimetable.course && 
                user.year === this.currentTimetable.year) {
                if (!user.notifications) user.notifications = [];
                user.notifications.unshift(notification);
            }
        });

        localStorage.setItem('users', JSON.stringify(users));
    }

    downloadTimetable() {
        if (!this.currentTimetable || Object.keys(this.currentTimetable.schedule).length === 0) {
            this.showToast('No timetable to download', 'error');
            return;
        }

        const title = `${this.currentTimetable.course} Year ${this.currentTimetable.year} - ${this.currentTimetable.semester === '1' ? 'First' : 'Second'} Semester`;
        const content = document.getElementById('timetableGrid').outerHTML;
        const fullContent = `
            <html>
                <head>
                    <title>${title}</title>
                    <style>
                        table { border-collapse: collapse; width: 100%; }
                        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                        .class-item { padding: 8px; border-radius: 4px; }
                    </style>
                </head>
                <body>
                    <h1>${title}</h1>
                    ${content}
                </body>
            </html>
        `;
        
        const blob = new Blob([fullContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `timetable_${this.currentTimetable.course}_${this.currentTimetable.year}_${this.currentTimetable.semester}.html`;
        a.click();
        URL.revokeObjectURL(url);
    }

    handleFilterChange() {
        const filters = this.getSelectedFilters();
        if (filters.course && filters.year && filters.semester) {
            this.loadTimetable();
        } else {
            this.clearTimetable();
            this.currentTimetable = null;
            this.updateTimetableInfo();
        }
    }

    loadTimetable() {
        const filters = this.getSelectedFilters();
        if (!filters.course || !filters.year || !filters.semester) return;

        const timetableKey = this.getTimetableKey(filters);
        const savedTimetable = localStorage.getItem(timetableKey);

        if (savedTimetable) {
            this.currentTimetable = JSON.parse(savedTimetable);
            this.displayTimetable();
            this.updateTimetableInfo();
            this.enableActionButtons();
        } else {
            this.clearTimetable();
            this.currentTimetable = null;
            this.updateTimetableInfo();
            this.disableActionButtons();
        }
    }

    displayTimetable() {
        this.clearTimetable();
        
        if (!this.currentTimetable || !this.currentTimetable.schedule) return;

        const schedule = this.currentTimetable.schedule;
        Object.entries(schedule).forEach(([key, classInfo]) => {
            const [rowIndex, colIndex] = key.split(',').map(Number);
            const cell = document.querySelector(`#timetableGrid tbody tr:nth-child(${rowIndex}) td:nth-child(${colIndex})`);
            
            if (!cell) return;

            // Mark cell as occupied
            cell.classList.add('occupied');

            // Only display content for the first hour of the class
            if (classInfo.isMainSlot) {
                const endTime = this.formatHourToTime(classInfo.startHour + classInfo.duration);
                const timeRange = `${classInfo.time} - ${endTime}`;

                cell.innerHTML = `
                    <div class="class-item" style="background-color: ${classInfo.color}; height: ${classInfo.duration * 100}%;">
                        <div class="class-name">${classInfo.name}</div>
                        <div class="class-details">
                            <span><i class="fas fa-user"></i> ${classInfo.lecturer}</span>
                            <span><i class="fas fa-door-open"></i> ${classInfo.room}</span>
                            <span><i class="fas fa-clock"></i> ${timeRange}</span>
                        </div>
                        ${classInfo.notes ? `<div class="class-notes">${classInfo.notes}</div>` : ''}
                    </div>
                `;

                // Add continuation cells for multi-hour classes
                for (let i = 1; i < classInfo.duration; i++) {
                    const nextRow = rowIndex + i;
                    const nextCell = document.querySelector(`#timetableGrid tbody tr:nth-child(${nextRow}) td:nth-child(${colIndex})`);
                    if (nextCell) {
                        nextCell.classList.add('occupied', 'continuation');
                        nextCell.style.border = 'none';
                    }
                }
            }
        });
    }

    clearTimetable() {
        const cells = document.querySelectorAll('#timetableGrid .time-slot');
        cells.forEach(cell => {
            cell.innerHTML = '';
            cell.classList.remove('occupied');
        });
        this.disableActionButtons();
    }

    showHistoryModal() {
        const historyList = document.getElementById('historyList');
        historyList.innerHTML = '';

        this.history.forEach(entry => {
            const item = document.createElement('div');
            item.className = 'history-item';
            item.innerHTML = `
                <div class="history-info">
                    <span class="history-action">${this.formatHistoryAction(entry.action)}</span>
                    <span class="history-date">${new Date(entry.date).toLocaleString()}</span>
                </div>
                <div class="history-details">${this.formatHistoryDetails(entry)}</div>
            `;
            historyList.appendChild(item);
        });

        this.showModal('historyModal');
    }

    formatHistoryAction(action) {
        const actions = {
            'create': 'Created Timetable',
            'save': 'Saved Changes',
            'publish': 'Published Timetable',
            'addClass': 'Added Class',
            'import': 'Imported Timetable'
        };
        return actions[action] || action;
    }

    formatHistoryDetails(entry) {
        switch (entry.action) {
            case 'addClass':
                return `Added ${entry.data.name} (${entry.data.day} at ${entry.data.time})`;
            case 'save':
            case 'publish':
                return `Version ${entry.data.version}`;
            default:
                return '';
        }
    }

    addToHistory(action, data) {
        this.history.unshift({
            action,
            data,
            date: new Date().toISOString()
        });
    }

    // UI Helper Methods
    showModal(modalId) {
        document.getElementById(modalId).classList.add('active');
    }

    hideModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
        if (modalId === 'classModal') {
            this.selectedCell = null;
        }
    }

    showToast(message, type = 'success') {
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

    getTimetableKey(filters = null) {
        const f = filters || this.currentTimetable;
        return `timetable_${f.course}_${f.year}_${f.semester}`;
    }

    getSelectedFilters() {
        return {
            course: document.getElementById('courseTimetableFilter').value,
            year: document.getElementById('yearTimetableFilter').value,
            semester: document.getElementById('semesterFilter').value
        };
    }

    updateTimetableInfo() {
        const info = document.getElementById('currentTimetableInfo');
        if (this.currentTimetable) {
            info.textContent = `${this.currentTimetable.course} Year ${this.currentTimetable.year} - ${this.currentTimetable.semester === '1' ? 'First' : 'Second'} Semester (v${this.currentTimetable.version})`;
        } else {
            info.textContent = 'No timetable selected';
        }
    }

    enableActionButtons() {
        document.getElementById('saveTimetableBtn').disabled = false;
        document.getElementById('publishTimetableBtn').disabled = false;
        document.getElementById('downloadTimetableBtn').disabled = false;
    }

    disableActionButtons() {
        document.getElementById('saveTimetableBtn').disabled = true;
        document.getElementById('publishTimetableBtn').disabled = true;
        document.getElementById('downloadTimetableBtn').disabled = true;
    }

    checkAuth() {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (!currentUser || !currentUser.isAdmin) {
            window.location.href = 'index.html';
        }
    }
}

// Initialize the timetable manager
const timetableManager = new TimetableManager();