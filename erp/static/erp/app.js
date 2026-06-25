// Array of Fun and Motivational Quotes about School Life
const schoolQuotes = [
    {
        text: "School is a building which has four walls with tomorrow inside.",
        author: "Lon Watters"
    },
    {
        text: "The roots of education are bitter, but the fruit is sweet.",
        author: "Aristotle"
    },
    {
        text: "In school, you are taught a lesson and then given a test. In life, you are given a test that teaches you a lesson.",
        author: "Tom Bodett"
    },
    {
        text: "Why does school feel like a 7-hour subscription to a service you didn't buy? Just kidding, knowledge is power!",
        author: "Student Humor"
    },
    {
        text: "Intelligence plus character - that is the goal of true education.",
        author: "Martin Luther King Jr."
    },
    {
        text: "Respect your teachers! They are the guides who show you that even mistakes can be erased and corrected.",
        author: "Unknown"
    },
    {
        text: "No, I'm not copying. I'm just cross-referencing my peer-reviewed insights in real-time.",
        author: "Exam Room Humor"
    },
    {
        text: "School is the ultimate sandbox. You construct memories, write scripts of friendship, and level up daily.",
        author: "Modern Student"
    },
    {
        text: "You can drag a student to calculus, but you cannot make him think about anything but lunch.",
        author: "Cafeteria Wiseman"
    },
    {
        text: "Education is not preparation for life; education is life itself.",
        author: "John Dewey"
    }
];

// Helper to get CSRF Token from cookie
function getCSRFToken() {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, 10) === 'csrftoken=') {
                cookieValue = decodeURIComponent(cookie.substring(10));
                break;
            }
        }
    }
    return cookieValue;
}

// Document Ready
document.addEventListener('DOMContentLoaded', () => {
    initQuotes();
    initTabs();
    initForms();
    initLeaveValidation();
    initStudentDirectory();
    initGlobalNavigation();
    initFeeSearch();
    initAcademicDirectory();
    initFacultyMaintenance();
    
    // Scroll chat message list to bottom initially
    const chatMessages = document.getElementById('widget-chat-messages');
    if (chatMessages) {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
});

// Quote Generator Logic
function initQuotes() {
    const quoteText = document.getElementById('quote-text');
    const quoteAuthor = document.getElementById('quote-author');
    const nextQuoteBtn = document.getElementById('next-quote-btn');

    if (!quoteText || !quoteAuthor || !nextQuoteBtn) return;

    // Show initial quote
    changeQuote(quoteText, quoteAuthor);

    // Button event listener
    nextQuoteBtn.addEventListener('click', () => {
        quoteText.style.opacity = '0';
        quoteAuthor.style.opacity = '0';
        
        setTimeout(() => {
            changeQuote(quoteText, quoteAuthor);
            quoteText.style.opacity = '1';
            quoteAuthor.style.opacity = '1';
        }, 300);
    });
}

function changeQuote(textElem, authorElem) {
    const randomIndex = Math.floor(Math.random() * schoolQuotes.length);
    const selected = schoolQuotes[randomIndex];
    
    textElem.textContent = `"${selected.text}"`;
    authorElem.textContent = `— ${selected.author}`;
}

/// Tab Navigation History Stack
let tabHistory = ['admissions'];

// Switch page tabs programmatically or via navbar
// Helper to reset Fee tab state when leaving it
function resetFeeSearch() {
    const feeSearchInput = document.getElementById('fee-search-input');
    const feeSearchPlaceholder = document.getElementById('fee-search-placeholder');
    const feeSelectionBox = document.getElementById('fee-selection-box');
    const feeDetailsContainer = document.getElementById('fee-details-container');

    if (feeSearchInput) feeSearchInput.value = '';
    if (feeDetailsContainer) feeDetailsContainer.style.display = 'none';
    if (feeSelectionBox) feeSelectionBox.style.display = 'none';
    if (feeSearchPlaceholder) {
        feeSearchPlaceholder.style.display = 'block';
        feeSearchPlaceholder.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 48px; height: 48px; color: var(--text-muted); margin-bottom: 1rem; opacity: 0.7; display: block; margin-left: auto; margin-right: auto;">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.637 10.637z" />
            </svg>
            <p style="font-size: 0.95rem; font-weight: 500;">Please search for a student above to access their fee ledger and statement details.</p>
        `;
    }
}

function switchToTab(tabId, pushToHistory = true) {
    const menuItems = document.querySelectorAll('.menu-item');
    const tabContents = document.querySelectorAll('.erp-tab-content');

    const targetBtn = Array.from(menuItems).find(btn => btn.getAttribute('data-tab') === tabId);
    if (!targetBtn) return;

    // Remove active class
    menuItems.forEach(btn => btn.classList.remove('active'));
    tabContents.forEach(tab => tab.classList.remove('active'));

    // Add active class
    targetBtn.classList.add('active');
    const targetTab = document.getElementById(`tab-${tabId}`);
    if (targetTab) {
        targetTab.classList.add('active');
        
        // Push to history
        if (pushToHistory) {
            const lastTab = tabHistory[tabHistory.length - 1];
            if (lastTab !== tabId) {
                tabHistory.push(tabId);
            }
        }

        // Always show the back button on all pages/tabs
        const backBtn = document.getElementById('global-btn-back');
        if (backBtn) {
            backBtn.style.display = 'flex';
        }

        // Reset fee search if leaving the fees page
        if (tabId !== 'fees') {
            resetFeeSearch();
        }

        // Update status label in global navigation bar
        const statusLabel = document.getElementById('global-nav-status');
        if (statusLabel) {
            const pageName = targetBtn.textContent.trim();
            statusLabel.textContent = `Current Page: ${pageName}`;
        }
        
        // Smooth scroll
        const yOffset = -120; 
        const y = targetTab.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({top: y, behavior: 'smooth'});
    }
}

// Tab Navigation Logic
function initTabs() {
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            const tabId = item.getAttribute('data-tab');
            switchToTab(tabId, true);
        });
    });
}

// Initialize Global Back and Home Navigation Buttons
function initGlobalNavigation() {
    const backBtn = document.getElementById('global-btn-back');
    const homeBtn = document.getElementById('global-btn-home');

    if (backBtn) {
        backBtn.addEventListener('click', () => {
            // 1. If modal overlay is active, close it
            const modalOverlay = document.getElementById('modal-overlay');
            if (modalOverlay && modalOverlay.classList.contains('active')) {
                hideSuccessModal();
                return;
            }

            // 2. If student report card sub-page is active, go back to directory listing
            const reportCardView = document.getElementById('student-report-card-view');
            if (reportCardView && reportCardView.style.display === 'block') {
                document.getElementById('student-report-card-view').style.display = 'none';
                const directoryView = document.getElementById('student-directory-view');
                if (directoryView) {
                    directoryView.style.display = 'block';
                }
                activeStudent = null;
                return;
            }

            // 3. Otherwise, go back through tab history
            if (tabHistory.length > 1) {
                tabHistory.pop(); // Remove current tab from stack
                const prevTab = tabHistory[tabHistory.length - 1];
                switchToTab(prevTab, false); // Switch without pushing again
            } else {
                switchToTab('admissions');
            }
        });
    }

    if (homeBtn) {
        homeBtn.addEventListener('click', () => {
            // Close modal overlay if open
            const modalOverlay = document.getElementById('modal-overlay');
            if (modalOverlay && modalOverlay.classList.contains('active')) {
                hideSuccessModal();
            }

            // Reset student directory view back to directory list
            const reportCardView = document.getElementById('student-report-card-view');
            if (reportCardView) {
                reportCardView.style.display = 'none';
            }
            const directoryView = document.getElementById('student-directory-view');
            if (directoryView) {
                directoryView.style.display = 'block';
            }
            activeStudent = null;

            switchToTab('admissions');
        });
    }
}

// Form Interactions with backend AJAX POST
function initForms() {
    // 1. Admission Form Submission
    const admissionForm = document.getElementById('admission-form');
    if (admissionForm) {
        admissionForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const studentName = document.getElementById('adm-student-name').value;
            const dob = document.getElementById('adm-dob').value;
            const grade = document.getElementById('adm-grade').value;
            const parentName = document.getElementById('adm-parent').value;
            const contactPhone = document.getElementById('adm-contact').value;

            const payload = {
                student_name: studentName,
                dob: dob,
                grade: grade,
                parent_name: parentName,
                contact_phone: contactPhone
            };

            fetch('/api/admission/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': getCSRFToken()
                },
                body: JSON.stringify(payload)
            })
            .then(res => res.json())
            .then(data => {
                if (data.status === 'success') {
                    alert("Application Submitted");
                    showSuccessModal(data.title, data.message);
                    admissionForm.reset();
                    const contactInput = document.getElementById('adm-contact');
                    if (contactInput) contactInput.value = '+91 ';
                } else {
                    showSuccessModal("Submission Error", data.message || "An error occurred.");
                }
            })
            .catch(err => {
                console.error("AJAX Error:", err);
                showSuccessModal("Network Error", "Unable to contact the Django database server.");
            });
        });
    }



    // 3. Leave Application Form
    const leaveForm = document.getElementById('leave-form');
    if (leaveForm) {
        leaveForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const leaveType = document.getElementById('leave-type').value;
            const startDate = document.getElementById('leave-start').value;
            const endDate = document.getElementById('leave-end').value;
            const reason = document.getElementById('leave-desc').value;

            // Compulsory character count validation (100 letters minimum)
            if (reason.length < 100) {
                showSuccessModal(
                    "Validation Error",
                    `Detailed reason must be at least 100 letters compulsory. Your current count is <strong>${reason.length}</strong> letters. Please expand your explanation before submitting.`
                );
                return;
            }

            const payload = {
                leave_type: leaveType,
                start_date: startDate,
                end_date: endDate,
                reason: reason
            };

            fetch('/api/leave/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': getCSRFToken()
                },
                body: JSON.stringify(payload)
            })
            .then(res => res.json())
            .then(data => {
                if (data.status === 'success') {
                    showSuccessModal(data.title, data.message);
                    leaveForm.reset();
                    // Re-run setup to pre-fill start date after reset
                    initLeaveValidation();
                } else {
                    showSuccessModal("Form Error", data.message);
                }
            })
            .catch(err => {
                console.error("AJAX Error:", err);
                showSuccessModal("Network Error", "Unable to register the leave application.");
            });
        });
    }

    // 4. Communication Chat Form (Global Widget)
    const chatForm = document.getElementById('widget-chat-form');
    const chatInput = document.getElementById('widget-chat-input');
    const chatMessages = document.getElementById('widget-chat-messages');

    if (chatForm && chatInput && chatMessages) {
        chatForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const msgText = chatInput.value.trim();
            if (!msgText) return;

            const payload = { message: msgText };

            // 1. Append user message locally first for instant feedback
            appendChatMessage('Parent / Student', msgText, 'Sending...');
            chatInput.value = '';
            chatMessages.scrollTop = chatMessages.scrollHeight;

            // Remove placeholder sending message after loading finishes
            const loadingSpan = Array.from(chatMessages.querySelectorAll('.chat-message-time')).find(el => el.textContent === 'Sending...');

            fetch('/api/chat/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': getCSRFToken()
                },
                body: JSON.stringify(payload)
            })
            .then(res => res.json())
            .then(data => {
                if (data.status === 'success') {
                    // Update timestamp on the student message
                    if (loadingSpan) {
                        loadingSpan.textContent = `${data.student_msg.sent_at} - Sent`;
                    }
                    
                    // Append AI reply after 800ms to feel natural
                    setTimeout(() => {
                        appendChatMessage(
                            data.teacher_reply.sender,
                            data.teacher_reply.message,
                            `${data.teacher_reply.sent_at} - Online`
                        );
                        chatMessages.scrollTop = chatMessages.scrollHeight;
                        
                        // Switch tabs dynamically if navigated by AI
                        if (data.navigate_to) {
                            switchToTab(data.navigate_to, true);
                        }
                    }, 800);
                }
            })
            .catch(err => {
                console.error("AJAX Error:", err);
                if (loadingSpan) {
                    loadingSpan.textContent = 'Failed to deliver';
                    loadingSpan.style.color = 'var(--accent)';
                }
            });
        });
    }

    // Helper to clear chat history in DOM and database
    function clearChatUIAndHistory() {
        const chatMessages = document.getElementById('widget-chat-messages');
        if (chatMessages) {
            chatMessages.innerHTML = `
                <div class="chat-message-item assistant">
                    <div class="chat-message-bubble">
                        Hello! I am the Portal AI Assistant. Ask me anything about the application features, grades, fee dues, attendance check-ins, or lecture schedules, and I will query the database and guide you!
                    </div>
                    <span class="chat-message-time">Portal AI Assistant - 09:00 AM</span>
                </div>
            `;
        }

        fetch('/api/chat/clear/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCSRFToken()
            }
        })
        .catch(err => console.error("Error clearing chat database:", err));
    }

    // Global Chat Widget Toggle Actions
    const widgetToggle = document.getElementById('chat-widget-toggle');
    const widgetBox = document.getElementById('chat-widget-box');
    const widgetClose = document.getElementById('chat-widget-close-btn');

    if (widgetToggle && widgetBox) {
        widgetToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            if (widgetBox.style.display === 'none') {
                clearChatUIAndHistory();
                widgetBox.style.display = 'flex';
                const widgetChatMessages = document.getElementById('widget-chat-messages');
                if (widgetChatMessages) {
                    widgetChatMessages.scrollTop = widgetChatMessages.scrollHeight;
                }
            } else {
                widgetBox.style.display = 'none';
                clearChatUIAndHistory();
            }
        });
    }

    if (widgetClose && widgetBox) {
        widgetClose.addEventListener('click', (e) => {
            e.stopPropagation();
            widgetBox.style.display = 'none';
            clearChatUIAndHistory();
        });
    }

    // Close chat box when clicking outside
    document.addEventListener('click', (e) => {
        if (widgetBox && widgetBox.style.display === 'flex') {
            if (!widgetBox.contains(e.target) && !widgetToggle.contains(e.target)) {
                widgetBox.style.display = 'none';
                clearChatUIAndHistory();
            }
        }
    });

    // Modal Close
    const closeModalBtn = document.getElementById('modal-close-btn');
    const modalOverlay = document.getElementById('modal-overlay');
    if (closeModalBtn && modalOverlay) {
        closeModalBtn.addEventListener('click', hideSuccessModal);
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) hideSuccessModal();
        });
    }
}

// Append chat message utility (styled using widget classes)
function appendChatMessage(sender, text, timestamp) {
    const chatMessages = document.getElementById('widget-chat-messages');
    if (!chatMessages) return;

    const msgContainer = document.createElement('div');
    msgContainer.className = 'chat-message-item';

    if (sender === 'Parent / Student' || sender === 'Student') {
        msgContainer.classList.add('user');
        msgContainer.innerHTML = `
            <div class="chat-message-bubble">
                ${text}
            </div>
            <span class="chat-message-time">${timestamp}</span>
        `;
    } else {
        msgContainer.classList.add('assistant');
        msgContainer.innerHTML = `
            <div class="chat-message-bubble">
                ${text}
            </div>
            <span class="chat-message-time">${sender} - ${timestamp}</span>
        `;
    }
    chatMessages.appendChild(msgContainer);
}

// Show/Hide Success Modal
function showSuccessModal(title, bodyHTML, isWide = false) {
    const modalOverlay = document.getElementById('modal-overlay');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalCard = document.getElementById('modal-card');
    const modalIcon = document.getElementById('modal-icon');

    if (!modalOverlay || !modalTitle || !modalBody) return;

    modalTitle.textContent = title;
    
    // Check if it's HTML node/content vs plain string
    if (typeof bodyHTML === 'string') {
        modalBody.innerHTML = bodyHTML;
    } else {
        modalBody.innerHTML = '';
        modalBody.appendChild(bodyHTML);
    }

    if (isWide && modalCard) {
        modalCard.classList.add('wide');
        if (modalIcon) modalIcon.style.display = 'none';
    } else if (modalCard) {
        modalCard.classList.remove('wide');
        if (modalIcon) modalIcon.style.display = 'flex';
    }

    modalOverlay.classList.add('active');
}

function hideSuccessModal() {
    const modalOverlay = document.getElementById('modal-overlay');
    const modalCard = document.getElementById('modal-card');
    const modalIcon = document.getElementById('modal-icon');
    
    if (modalOverlay) {
        modalOverlay.classList.remove('active');
    }
    
    // Reset layout styles after modal hides
    setTimeout(() => {
        if (modalCard) modalCard.classList.remove('wide');
        if (modalIcon) modalIcon.style.display = 'flex';
    }, 300);
}

// Features Cards Click
function selectFeatureCard(cardName) {
    let title = "";
    
    if (cardName === 'achievements') {
        title = "Apex Horizon Academy Achievements";
        const template = document.getElementById('achievements-tpl');
        if (template) {
            const clone = template.content.cloneNode(true);
            showSuccessModal(title, clone, true);
        }
    } else if (cardName === 'facilities') {
        title = "Apex Horizon Academy Campus Facilities";
        const template = document.getElementById('facilities-tpl');
        if (template) {
            const clone = template.content.cloneNode(true);
            showSuccessModal(title, clone, true);
        }
    } else if (cardName === 'preferences') {
        title = "Apex Horizon Academy Academic Preferences";
        const template = document.getElementById('preferences-tpl');
        if (template) {
            const clone = template.content.cloneNode(true);
            showSuccessModal(title, clone, true);
        }
    } else if (cardName === 'faculty') {
        title = "Apex Horizon Academy Faculty Information";
        const template = document.getElementById('faculty-tpl');
        if (template) {
            const clone = template.content.cloneNode(true);
            showSuccessModal(title, clone, true);
        }
    }
}

// Set up validation constraints for Leave Requests
function initLeaveValidation() {
    const startInput = document.getElementById('leave-start');
    const endInput = document.getElementById('leave-end');
    const descInput = document.getElementById('leave-desc');
    const wordCountFeedback = document.getElementById('word-count-feedback');
    const wordCountBadge = document.getElementById('word-count-badge');

    if (!startInput || !endInput) return;

    // 1. Get today's date formatted as YYYY-MM-DD
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const todayStr = `${yyyy}-${mm}-${dd}`;

    // 2. Calculate today + 5 days
    const maxDate = new Date(today);
    maxDate.setDate(today.getDate() + 5);
    const max_yyyy = maxDate.getFullYear();
    const max_mm = String(maxDate.getMonth() + 1).padStart(2, '0');
    const max_dd = String(maxDate.getDate()).padStart(2, '0');
    const maxStr = `${max_yyyy}-${max_mm}-${max_dd}`;

    // Set value and min/max boundaries
    startInput.value = todayStr;
    endInput.min = todayStr;
    endInput.max = maxStr;

    // Reset feedback text on init
    if (descInput && wordCountFeedback && wordCountBadge) {
        const updateWordCount = () => {
            const text = descInput.value;
            const letterCount = text.length;

            wordCountBadge.textContent = `${letterCount} / 100 letters`;

            if (letterCount >= 100) {
                wordCountFeedback.style.color = 'var(--success)';
                wordCountFeedback.querySelector('span').textContent = 'Validation passed!';
            } else {
                wordCountFeedback.style.color = '#ef4444';
                wordCountFeedback.querySelector('span').textContent = 'Compulsory minimum 100 letters';
            }
        };

        descInput.addEventListener('input', updateWordCount);
        updateWordCount(); // Initial execution
    }
}

// Faculty Details Maintenance (Linked with Biometrics)
function initFacultyMaintenance() {
    const tbody = document.getElementById('faculty-maintenance-tbody');
    const presentMetric = document.getElementById('faculty-metric-present');
    const subMetric = document.getElementById('faculty-metric-sub');

    if (!tbody) return;

    // Faculty data array derived from the class timetable
    const faculties = [
        { name: "Mrs. Anandhi", dept: "Tamil", biometric: "Checked-In", status: "Class taken", sub: "" },
        { name: "Mrs. Sarah Jenkins", dept: "English", biometric: "Checked-In", status: "Class taken", sub: "" },
        { name: "Mr. Ramanujam", dept: "Mathematics", biometric: "Checked-In", status: "Class taken", sub: "" },
        { name: "Dr. Albert Ross", dept: "Physics / Science", biometric: "Absent", status: "Substitute taken", sub: "Mr. Ramanujam" },
        { name: "Prof. Dave Carter", dept: "Social Science / Economics", biometric: "Checked-In", status: "Class taken", sub: "" },
        { name: "Dr. Radha Krishnan", dept: "Chemistry", biometric: "Checked-In", status: "Class taken", sub: "" },
        { name: "Mr. Srinivasan", dept: "Computer Science", biometric: "Checked-In", status: "Class taken", sub: "" },
        { name: "Dr. Venkatraman", dept: "Botany", biometric: "Checked-In", status: "Class taken", sub: "" },
        { name: "Dr. Shalini", dept: "Zoology", biometric: "Checked-In", status: "Class taken", sub: "" },
        { name: "Mr. Gurumurthy", dept: "Commerce", biometric: "Checked-In", status: "Class taken", sub: "" },
        { name: "Mrs. Lakshmi", dept: "Accountancy", biometric: "Checked-In", status: "Class taken", sub: "" },
        { name: "Mr. K. Mani", dept: "Physical Director - PT", biometric: "Checked-In", status: "Class taken", sub: "" }
    ];

    function renderFacultyTable() {
        tbody.innerHTML = '';
        
        let presentCount = 0;
        let subCount = 0;

        faculties.forEach((fac, index) => {
            if (fac.biometric === "Checked-In") {
                presentCount++;
            }
            if (fac.status === "Substitute taken") {
                subCount++;
            }

            const tr = document.createElement('tr');
            tr.style.borderBottom = '1px solid var(--border)';
            
            // 1. Faculty Name
            const nameTd = document.createElement('td');
            nameTd.style.padding = '0.75rem 1rem';
            nameTd.style.fontWeight = '600';
            nameTd.textContent = fac.name;
            
            // 2. Subject / Dept
            const deptTd = document.createElement('td');
            deptTd.style.padding = '0.75rem 1rem';
            deptTd.textContent = fac.dept;
            
            // 3. Biometric Log Status
            const bioTd = document.createElement('td');
            bioTd.style.padding = '0.75rem 1rem';
            const bioBadge = document.createElement('span');
            bioBadge.style.display = 'inline-block';
            bioBadge.style.fontSize = '0.75rem';
            bioBadge.style.fontWeight = '700';
            bioBadge.style.padding = '0.2rem 0.5rem';
            bioBadge.style.borderRadius = '4px';
            if (fac.biometric === "Checked-In") {
                bioBadge.style.background = 'rgba(16, 185, 129, 0.1)';
                bioBadge.style.color = 'var(--success)';
                bioBadge.style.border = '1px solid rgba(16, 185, 129, 0.2)';
                bioBadge.textContent = 'Checked-In';
            } else {
                bioBadge.style.background = 'rgba(239, 68, 68, 0.1)';
                bioBadge.style.color = '#ef4444';
                bioBadge.style.border = '1px solid rgba(239, 68, 68, 0.2)';
                bioBadge.textContent = 'Absent';
            }
            bioTd.appendChild(bioBadge);

            // 4. Class Status
            const statusTd = document.createElement('td');
            statusTd.style.padding = '0.75rem 1rem';
            
            const statusSelect = document.createElement('select');
            statusSelect.className = 'form-control';
            statusSelect.style.padding = '0.25rem 0.5rem';
            statusSelect.style.fontSize = '0.85rem';
            statusSelect.style.height = 'auto';
            statusSelect.style.marginBottom = '0.35rem';
            statusSelect.style.display = 'block';
            statusSelect.style.width = '100%';

            const optTaken = document.createElement('option');
            optTaken.value = "Class taken";
            optTaken.textContent = "Class taken";
            optTaken.selected = (fac.status === "Class taken");
            statusSelect.appendChild(optTaken);

            const optSub = document.createElement('option');
            optSub.value = "Substitute taken";
            optSub.textContent = "Substitute taken";
            optSub.selected = (fac.status === "Substitute taken");
            statusSelect.appendChild(optSub);

            const statusText = document.createElement('div');
            statusText.style.fontSize = '0.75rem';
            statusText.style.fontWeight = '600';
            statusText.style.marginTop = '0.25rem';
            
            if (fac.status === "Class taken") {
                statusText.style.color = 'var(--success)';
                statusText.textContent = "Class taken";
            } else {
                statusText.style.color = 'var(--accent)';
                statusText.textContent = `Substitute faculty ${fac.sub || '[None]'} has taken the class`;
            }

            statusTd.appendChild(statusSelect);
            statusTd.appendChild(statusText);

            // 5. Assign Substitute
            const subTd = document.createElement('td');
            subTd.style.padding = '0.75rem 1rem';
            
            const subSelect = document.createElement('select');
            subSelect.className = 'form-control';
            subSelect.style.padding = '0.25rem 0.5rem';
            subSelect.style.fontSize = '0.85rem';
            subSelect.style.height = 'auto';
            subSelect.style.width = '100%';
            
            // Populate dropdown with other checked-in teachers
            const optDefault = document.createElement('option');
            optDefault.value = "";
            optDefault.textContent = "Select Substitute";
            optDefault.disabled = true;
            optDefault.selected = !fac.sub;
            subSelect.appendChild(optDefault);

            faculties.forEach(otherFac => {
                if (otherFac.name !== fac.name && otherFac.biometric === "Checked-In") {
                    const opt = document.createElement('option');
                    opt.value = otherFac.name;
                    opt.textContent = otherFac.name;
                    opt.selected = (fac.sub === otherFac.name);
                    subSelect.appendChild(opt);
                }
            });

            if (fac.status === "Class taken") {
                subSelect.style.display = 'none';
            } else {
                subSelect.style.display = 'block';
            }

            subTd.appendChild(subSelect);

            // Event Listeners
            statusSelect.addEventListener('change', (e) => {
                const newStatus = e.target.value;
                fac.status = newStatus;
                if (newStatus === "Class taken") {
                    fac.sub = "";
                    subSelect.style.display = 'none';
                    statusText.style.color = 'var(--success)';
                    statusText.textContent = "Class taken";
                } else {
                    subSelect.style.display = 'block';
                    // Auto-assign first available checked-in faculty if none selected
                    if (!fac.sub) {
                        const firstCheckedIn = faculties.find(f => f.name !== fac.name && f.biometric === "Checked-In");
                        fac.sub = firstCheckedIn ? firstCheckedIn.name : "";
                        subSelect.value = fac.sub;
                    }
                    statusText.style.color = 'var(--accent)';
                    statusText.textContent = `Substitute faculty ${fac.sub || '[None]'} has taken the class`;
                }
                updateMetrics();
            });

            subSelect.addEventListener('change', (e) => {
                fac.sub = e.target.value;
                statusText.textContent = `Substitute faculty ${fac.sub} has taken the class`;
                updateMetrics();
            });

            tr.appendChild(nameTd);
            tr.appendChild(deptTd);
            tr.appendChild(bioTd);
            tr.appendChild(statusTd);
            tr.appendChild(subTd);

            tbody.appendChild(tr);
        });

        // Update metrics display
        if (presentMetric) presentMetric.textContent = presentCount;
        if (subMetric) subMetric.textContent = subCount;
    }

    function updateMetrics() {
        let presentCount = 0;
        let subCount = 0;
        faculties.forEach(fac => {
            if (fac.biometric === "Checked-In") {
                presentCount++;
            }
            if (fac.status === "Substitute taken") {
                subCount++;
            }
        });
        if (presentMetric) presentMetric.textContent = presentCount;
        if (subMetric) subMetric.textContent = subCount;
    }

    renderFacultyTable();
}

// Global state for active student report card view
let activeStudent = null;

// Example student database rows shown initially
const exampleStudents = [
    {
        id: 1,
        roll_id: "10402",
        name: "A. Pierce",
        grade_section: "Grade 10-A",
        parent_name: "Margaret Pierce",
        contact_phone: "+91 98765 43210",
        fee_status: "Cleared"
    },
    {
        id: 2,
        roll_id: "10405",
        name: "J. Watson",
        grade_section: "Grade 10-A",
        parent_name: "Dr. John Watson",
        contact_phone: "+91 87654 32109",
        fee_status: "Cleared"
    }
];

// Helper to convert any full student name to initial format (e.g. Alexander Pierce -> A. Pierce)
function formatNameToInitials(name) {
    if (!name) return "";
    const parts = name.trim().split(/\s+/);
    if (parts.length <= 1) return name;
    // Check if it already has an initial
    if (parts[0].length === 2 && parts[0][1] === '.') {
        return name;
    }
    let initials = "";
    for (let i = 0; i < parts.length - 1; i++) {
        if (parts[i].length > 0) {
            initials += parts[i][0].toUpperCase() + ". ";
        }
    }
    initials += parts[parts.length - 1];
    return initials;
}

// Helper to remove any # prefix from roll numbers
function formatRollId(rollId) {
    if (!rollId) return "";
    return rollId.replace('#', '').trim();
}

// Helper to format parent contact to Indian mobile phone layout (+91 XXXXX XXXXX)
function formatIndianPhoneNumber(phone) {
    if (!phone) return "";
    let clean = phone.replace(/\s+/g, '').replace('#', '');
    if (clean.startsWith('+91')) {
        let numPart = clean.slice(3);
        if (numPart.length === 10) {
            return `+91 ${numPart.slice(0, 5)} ${numPart.slice(5)}`;
        }
    } else if (clean.length === 10) {
        return `+91 ${clean.slice(0, 5)} ${clean.slice(5)}`;
    }
    return phone;
}

// Helper to get grade classification object
function getSubjectGrade(mark) {
    if (mark >= 90) return { letter: 'A+', class: 'grade-aplus', label: 'Outstanding' };
    if (mark >= 80) return { letter: 'A', class: 'grade-a', label: 'Excellent' };
    if (mark >= 70) return { letter: 'B', class: 'grade-b', label: 'Very Good' };
    if (mark >= 60) return { letter: 'C', class: 'grade-c', label: 'Good' };
    if (mark >= 50) return { letter: 'D', class: 'grade-d', label: 'Satisfactory' };
    return { letter: 'F', class: 'grade-f', label: 'Needs Improvement' };
}

// Generate HTML for the report card details page (right side split pane)
function generateReportCardHTML(data, forDownload = false) {
    const mathsGrade = getSubjectGrade(data.maths);
    const physicsGrade = getSubjectGrade(data.physics);
    const chemistryGrade = getSubjectGrade(data.chemistry);
    const englishGrade = getSubjectGrade(data.english);
    const computerGrade = getSubjectGrade(data.computer);
    const historyGrade = getSubjectGrade(data.history);

    const total = data.maths + data.physics + data.chemistry + data.english + data.computer + data.history;
    const percentage = Math.round((total / 600) * 100);
    const overallGrade = getSubjectGrade(percentage);

    const actionsRow = forDownload ? '' : `
        <div class="report-actions-row" style="display: flex; gap: 0.75rem; margin-bottom: 1.5rem; justify-content: flex-end; border-bottom: 1px solid var(--border); padding-bottom: 1rem; align-items: center; flex-wrap: wrap;">
            <span style="font-size: 0.85rem; color: var(--text-muted); margin-right: auto;">Actions:</span>
            <button class="btn-primary" id="btn-print-report" style="background: var(--text-secondary); padding: 0.45rem 1rem; font-size: 0.85rem; border-radius: var(--radius-sm); border: none; cursor: pointer;">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" style="width: 15px; height: 15px; vertical-align: middle; margin-right: 0.25rem;">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6.72 13.82l-.24-1.2h8.04l-.24 1.2M7.5 18h9M7.5 21h9m-9-15h9m-9-3h9m-11 6v12h14v-12H4.5z" />
                </svg>
                Print Report
            </button>
            <button class="btn-primary" id="btn-download-report" style="background: var(--primary); padding: 0.45rem 1rem; font-size: 0.85rem; border-radius: var(--radius-sm); border: none; cursor: pointer;">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" style="width: 15px; height: 15px; vertical-align: middle; margin-right: 0.25rem;">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                Download Softcopy
            </button>
        </div>
    `;

    return `
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid var(--border); padding-bottom: 1rem; margin-bottom: 1.5rem;">
            <div>
                <h3 style="font-family: 'Outfit', sans-serif; color: var(--secondary); font-size: 1.3rem;">${data.term}</h3>
                <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.15rem;">Academic Session: 2025-26 | Published by Apex Horizon Faculty</p>
            </div>
            <span class="badge-faculty">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                Faculty Verified
            </span>
        </div>

        ${actionsRow}

        <!-- Metric cards -->
        <div class="report-meta-grid">
            <div class="report-meta-card" style="border-top: 3px solid var(--primary);">
                <span>Total Marks</span>
                <h3>${total} / 600</h3>
            </div>
            <div class="report-meta-card" style="border-top: 3px solid var(--success);">
                <span>Percentage</span>
                <h3>${percentage}%</h3>
            </div>
            <div class="report-meta-card" style="border-top: 3px solid var(--accent);">
                <span>Attendance</span>
                <h3>${data.attendance}%</h3>
            </div>
        </div>

        <h4 style="font-family: 'Outfit', sans-serif; font-size: 1rem; margin-bottom: 0.75rem; color: var(--secondary); font-weight: 700;">Subject-wise Grades</h4>
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>Subject</th>
                        <th>Max Marks</th>
                        <th>Marks Obtained</th>
                        <th>Grade</th>
                        <th>Remarks</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>Mathematics</td>
                        <td>100</td>
                        <td><strong>${data.maths}</strong></td>
                        <td><span class="grade-badge ${mathsGrade.class}">${mathsGrade.letter}</span></td>
                        <td><span style="font-size: 0.85rem; color: var(--text-secondary);">${mathsGrade.label}</span></td>
                    </tr>
                    <tr>
                        <td>Physics</td>
                        <td>100</td>
                        <td><strong>${data.physics}</strong></td>
                        <td><span class="grade-badge ${physicsGrade.class}">${physicsGrade.letter}</span></td>
                        <td><span style="font-size: 0.85rem; color: var(--text-secondary);">${physicsGrade.label}</span></td>
                    </tr>
                    <tr>
                        <td>Chemistry</td>
                        <td>100</td>
                        <td><strong>${data.chemistry}</strong></td>
                        <td><span class="grade-badge ${chemistryGrade.class}">${chemistryGrade.letter}</span></td>
                        <td><span style="font-size: 0.85rem; color: var(--text-secondary);">${chemistryGrade.label}</span></td>
                    </tr>
                    <tr>
                        <td>English Language & Lit.</td>
                        <td>100</td>
                        <td><strong>${data.english}</strong></td>
                        <td><span class="grade-badge ${englishGrade.class}">${englishGrade.letter}</span></td>
                        <td><span style="font-size: 0.85rem; color: var(--text-secondary);">${englishGrade.label}</span></td>
                    </tr>
                    <tr>
                        <td>Computer Science</td>
                        <td>100</td>
                        <td><strong>${data.computer}</strong></td>
                        <td><span class="grade-badge ${computerGrade.class}">${computerGrade.letter}</span></td>
                        <td><span style="font-size: 0.85rem; color: var(--text-secondary);">${computerGrade.label}</span></td>
                    </tr>
                    <tr>
                        <td>World History</td>
                        <td>100</td>
                        <td><strong>${data.history}</strong></td>
                        <td><span class="grade-badge ${historyGrade.class}">${historyGrade.letter}</span></td>
                        <td><span style="font-size: 0.85rem; color: var(--text-secondary);">${historyGrade.label}</span></td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div class="comments-block">
            <h5 style="font-family: 'Outfit', sans-serif; font-size: 0.9rem; color: var(--primary); margin-bottom: 0.25rem; font-weight: 700;">Class Teacher Remarks</h5>
            <p style="font-size: 0.9rem; color: var(--text-secondary); line-height: 1.5; font-style: italic;">
                "${data.comments}"
            </p>
        </div>
    `;
}

// Generate HTML when a report card isn't uploaded (404 response)
function generateNotUploadedHTML(term) {
    return `
        <div class="not-uploaded-container">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 48px; height: 48px; color: var(--text-muted);">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
            <div style="text-align: center;">
                <h4 style="font-family: 'Outfit', sans-serif; color: var(--text-primary); font-size: 1.15rem; margin-bottom: 0.25rem; font-weight: 700;">Report Card Not Available</h4>
                <p style="font-size: 0.9rem; color: var(--text-secondary); max-width: 340px; margin: 0 auto; line-height: 1.55;">
                    The term report for <strong>"${term}"</strong> has not been uploaded by the faculty yet.
                </p>
            </div>
        </div>
    `;
}

// Main Student Information & Search Directory handler
function initStudentDirectory() {
    const searchInput = document.getElementById('student-search-input');
    const searchBtn = document.getElementById('student-search-btn');
    const searchResultsBody = document.getElementById('student-search-results');
    const backBtn = document.getElementById('btn-back-to-directory');
    const termButtons = document.querySelectorAll('.report-term-btn');
    const reportPane = document.getElementById('report-card-display-pane');

    if (!searchResultsBody) return;

    // Helper to render students in the results table
    function renderStudents(students, isExample = false) {
        searchResultsBody.innerHTML = '';
        
        if (students.length === 0) {
            searchResultsBody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 3rem;">
                        No matching student records found in the database. Please refine your query or search by roll number.
                    </td>
                </tr>
            `;
            return;
        }

        students.forEach(student => {
            const tr = document.createElement('tr');
            
            const rollVal = formatRollId(student.roll_id);
            const nameVal = formatNameToInitials(student.name);
            const phoneVal = formatIndianPhoneNumber(student.contact_phone);
            const feeStatus = student.fee_status || "Cleared";
            const feeClass = feeStatus.toLowerCase() === 'cleared' ? 'paid' : 'pending';
            
            let nameHTML = nameVal;
            if (isExample) {
                nameHTML += ` <span style="font-size: 0.75rem; background: var(--primary-light); color: var(--primary); padding: 0.15rem 0.45rem; border-radius: 4px; font-weight: 700; margin-left: 0.5rem; text-transform: uppercase;">Example</span>`;
            }

            tr.innerHTML = `
                <td><strong>${rollVal}</strong></td>
                <td>${nameHTML}</td>
                <td>${student.grade_section}</td>
                <td>${student.parent_name}</td>
                <td><span style="font-family: monospace; font-size: 0.9rem;">${phoneVal}</span></td>
                <td><span class="status ${feeClass}">${feeStatus}</span></td>
                <td style="text-align: center;">
                    <button class="btn-primary btn-report-card" 
                        data-student-id="${student.id}" 
                        data-student-name="${nameVal}" 
                        data-student-roll="${rollVal}" 
                        data-student-grade="${student.grade_section}"
                        style="padding: 0.45rem 1rem; font-size: 0.85rem; border-radius: var(--radius-sm);">
                        Report Card
                    </button>
                </td>
            `;
            searchResultsBody.appendChild(tr);
        });
    }

    // 1. Initial State: Render Example Student Profiles (Functional Links)
    renderStudents(exampleStudents, true);

    // 2. Perform DB query
    function performSearch() {
        const query = searchInput.value.trim().replace('#', '');
        if (!query) {
            // Restore examples if they clear search
            renderStudents(exampleStudents, true);
            return;
        }

        // Show premium animated loading row
        searchResultsBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 3rem;">
                    <div class="loading-spinner" style="margin: 0 auto 0.75rem auto; width: 28px; height: 28px; border: 3px solid var(--border); border-top-color: var(--primary); border-radius: 50%;"></div>
                    Querying SQL records database...
                </td>
            </tr>
        `;

        fetch(`/api/search-students/?q=${encodeURIComponent(query)}`)
            .then(res => res.json())
            .then(data => {
                if (data.status === 'success') {
                    renderStudents(data.results, false);
                } else {
                    searchResultsBody.innerHTML = `
                        <tr>
                            <td colspan="7" style="text-align: center; color: #ef4444; padding: 2.5rem; font-weight: 600;">
                                DB Search Error: ${data.message}
                            </td>
                        </tr>
                    `;
                }
            })
            .catch(err => {
                console.error(err);
                searchResultsBody.innerHTML = `
                    <tr>
                        <td colspan="7" style="text-align: center; color: #ef4444; padding: 2.5rem; font-weight: 600;">
                            Network error connecting to Django server.
                        </td>
                    </tr>
                `;
            });
    }

    // Bind Search Event Handlers
    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }
    if (searchInput) {
        searchInput.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }

    // 3. Selection Event: Click "Report Card" button to go to split screen view
    searchResultsBody.addEventListener('click', (e) => {
        const reportBtn = e.target.closest('.btn-report-card');
        if (reportBtn) {
            const studentId = reportBtn.getAttribute('data-student-id');
            const studentName = reportBtn.getAttribute('data-student-name');
            const studentRoll = reportBtn.getAttribute('data-student-roll');
            const studentGrade = reportBtn.getAttribute('data-student-grade');

            activeStudent = {
                id: studentId,
                name: studentName,
                roll: studentRoll,
                grade: studentGrade
            };

            // Populate Split View Header
            const headerName = document.getElementById('report-student-name');
            const headerRoll = document.getElementById('report-student-roll');
            const headerGrade = document.getElementById('report-student-grade-badge');

            if (headerName) headerName.textContent = studentName;
            if (headerRoll) headerRoll.textContent = studentRoll;
            if (headerGrade) headerGrade.textContent = studentGrade;

            // Toggle screens
            document.getElementById('student-directory-view').style.display = 'none';
            document.getElementById('student-report-card-view').style.display = 'block';

            // Auto-trigger load of the first Mid Term Report
            const firstTermBtn = document.querySelector('.report-term-btn[data-term="1st Mid Term Report"]');
            if (firstTermBtn) {
                firstTermBtn.click();
            }
        }
    });

    // 4. Term Buttons Event Handlers (Split pane interaction)
    termButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            if (!activeStudent) return;

            // Update active states
            termButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const termName = btn.getAttribute('data-term');
            
            // Show loading animation in display pane
            reportPane.innerHTML = `
                <div style="text-align: center; padding: 5rem 1rem; color: var(--text-secondary);">
                    <div class="loading-spinner" style="margin: 0 auto 0.75rem auto; width: 32px; height: 32px; border: 3.5px solid var(--border); border-top-color: var(--primary); border-radius: 50%;"></div>
                    Fetching grades from SQL ledger...
                </div>
            `;

            fetch(`/api/get-report-card/?student_id=${activeStudent.id}&term=${encodeURIComponent(termName)}`)
                .then(res => {
                    if (res.status === 404) {
                        throw new Error('404');
                    }
                    return res.json();
                })
                .then(data => {
                    if (data.status === 'success') {
                        data.student_id = activeStudent.id;
                        reportPane.innerHTML = generateReportCardHTML(data, false);
                        bindReportActions(data);
                    } else {
                        reportPane.innerHTML = generateNotUploadedHTML(termName);
                    }
                })
                .catch(err => {
                    console.error(err);
                    reportPane.innerHTML = generateNotUploadedHTML(termName);
                });
        });
    });

    // 5. Back Button Event handler
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            document.getElementById('student-report-card-view').style.display = 'none';
            document.getElementById('student-directory-view').style.display = 'block';
            activeStudent = null;
        });
    }
}

// Bind Action Buttons (Print / Download Softcopy) inside the loaded Report Card
function bindReportActions(data) {
    const printBtn = document.getElementById('btn-print-report');
    const downloadBtn = document.getElementById('btn-download-report');

    if (printBtn) {
        printBtn.addEventListener('click', () => {
            window.print();
        });
    }

    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            triggerReportDownload(data);
        });
    }
}

// Trigger File Download & display Share Modal
function triggerReportDownload(data) {
    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${data.student_name} - ${data.term} Report Card</title>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap">
    <style>
        :root {
            --primary: #4f46e5;
            --primary-light: #e0e7ff;
            --secondary: #0f172a;
            --accent: #f59e0b;
            --success: #10b981;
            --background: #f8fafc;
            --surface: #ffffff;
            --border: #e2e8f0;
            --text-primary: #0f172a;
            --text-secondary: #475569;
            --text-muted: #94a3b8;
            --radius-md: 0.75rem;
            --radius-sm: 0.375rem;
        }
        body {
            font-family: 'Plus Jakarta Sans', sans-serif;
            background: var(--background);
            color: var(--text-primary);
            padding: 3rem 1.5rem;
            line-height: 1.5;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
            background: var(--surface);
            border: 1px solid var(--border);
            border-radius: var(--radius-md);
            padding: 2.5rem;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05);
        }
        .header {
            text-align: center;
            border-bottom: 2px solid var(--border);
            padding-bottom: 1.5rem;
            margin-bottom: 2rem;
        }
        .header h1 {
            font-family: 'Outfit', sans-serif;
            font-size: 2.25rem;
            color: var(--secondary);
            margin: 0 0 0.25rem 0;
            font-weight: 800;
        }
        .header p {
            font-size: 0.9rem;
            color: var(--text-secondary);
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin: 0;
            font-weight: 600;
        }
        .student-info-row {
            display: grid;
            grid-template-columns: 2fr 1fr 1fr;
            gap: 1.5rem;
            background: var(--primary-light);
            border: 1px solid rgba(79, 70, 229, 0.15);
            padding: 1.25rem 1.75rem;
            border-radius: var(--radius-md);
            margin-bottom: 2rem;
        }
        .student-info-item span {
            font-size: 0.75rem;
            font-weight: 700;
            color: var(--primary);
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }
        .student-info-item strong {
            display: block;
            font-size: 1.15rem;
            color: var(--secondary);
            margin-top: 0.15rem;
            font-family: 'Outfit', sans-serif;
        }
        .report-meta-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 1rem;
            margin-bottom: 2rem;
        }
        .report-meta-card {
            background: var(--background);
            border: 1px solid var(--border);
            border-radius: var(--radius-md);
            padding: 1.25rem 1rem;
            text-align: center;
            box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.02);
        }
        .report-meta-card span {
            font-size: 0.75rem;
            color: var(--text-muted);
            text-transform: uppercase;
            font-weight: 700;
        }
        .report-meta-card h3 {
            font-size: 1.65rem;
            font-family: 'Outfit', sans-serif;
            color: var(--secondary);
            margin: 0.25rem 0 0 0;
            font-weight: 800;
        }
        .table-wrapper {
            overflow-x: auto;
            border: 1px solid var(--border);
            border-radius: var(--radius-md);
            margin-bottom: 2rem;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            text-align: left;
            font-size: 0.95rem;
        }
        th {
            background: var(--background);
            color: var(--text-secondary);
            font-weight: 600;
            padding: 1rem 1.25rem;
            border-bottom: 1px solid var(--border);
        }
        td {
            padding: 1rem 1.25rem;
            border-bottom: 1px solid var(--border);
            color: var(--text-primary);
        }
        tr:last-child td {
            border-bottom: none;
        }
        .grade-badge {
            padding: 0.25rem 0.65rem;
            border-radius: 4px;
            font-weight: 700;
            font-size: 0.8rem;
            display: inline-block;
            text-transform: uppercase;
        }
        .grade-aplus { background: #ecfdf5; color: #065f46; }
        .grade-a { background: #ecfdf5; color: #059669; }
        .grade-b { background: #eff6ff; color: #1d4ed8; }
        .grade-c { background: #fffbeb; color: #d97706; }
        .grade-d { background: #fff7ed; color: #c2410c; }
        .grade-f { background: #fef2f2; color: #b91c1c; }
        .comments-block {
            background: rgba(79, 70, 229, 0.03);
            border-left: 4px solid var(--primary);
            padding: 1.5rem;
            border-radius: 0 var(--radius-md) var(--radius-md) 0;
            margin-top: 1.5rem;
        }
        .comments-block h5 {
            font-family: 'Outfit', sans-serif;
            font-size: 0.95rem;
            color: var(--primary);
            margin: 0 0 0.35rem 0;
            font-weight: 700;
        }
        .comments-block p {
            font-size: 0.9rem;
            color: var(--text-secondary);
            line-height: 1.5;
            font-style: italic;
            margin: 0;
        }
        .badge-faculty {
            background: #ecfdf5;
            color: #065f46;
            border: 1px solid rgba(16, 185, 129, 0.2);
            padding: 0.4rem 0.85rem;
            border-radius: 4px;
            font-size: 0.75rem;
            font-weight: 700;
            text-transform: uppercase;
            display: inline-flex;
            align-items: center;
            gap: 0.35rem;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Apex Horizon Academy</h1>
            <p>Building Tomorrow's Leaders Today</p>
        </div>
        
        <div class="student-info-row">
            <div class="student-info-item">
                <span>Student Academic Record</span>
                <strong>${data.student_name}</strong>
            </div>
            <div class="student-info-item">
                <span>Roll Number</span>
                <strong>${data.roll_id}</strong>
            </div>
            <div class="student-info-item" style="text-align: right;">
                <span>Academic Grade</span>
                <strong style="color: var(--primary);">${activeStudent ? activeStudent.grade : "Grade 10-A"}</strong>
            </div>
        </div>

        ${generateReportCardHTML(data, true)}
    </div>
</body>
</html>
    `;

    // Download locally as styled HTML
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.student_name.replace(/\s+/g, '_')}_${data.term.replace(/\s+/g, '_')}_Report_Card.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // Show custom share modal
    showCustomShareModal(data);
}

// Show premium custom sharing modal options
function showCustomShareModal(data) {
    const shareText = `Check out the academic report card of ${data.student_name} (${data.term}) at Apex Horizon Academy.`;
    const shareUrl = window.location.origin + `/api/get-report-card/?student_id=${data.student_id}&term=${encodeURIComponent(data.term)}`;
    const encodedText = encodeURIComponent(shareText + "\n" + shareUrl);

    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodedText}`;
    const emailSubject = encodeURIComponent(`Academic Report Card: ${data.student_name} - ${data.term}`);
    const emailBody = encodeURIComponent(`Hello,\n\nPlease find the academic performance details for ${data.student_name} (${data.term}) at Apex Horizon Academy.\n\nLink to report card ledger: ${shareUrl}\n\nBest regards,\nSchool Administration`);
    const mailtoUrl = `mailto:?subject=${emailSubject}&body=${emailBody}`;

    const modalHTML = `
        <div style="text-align: center; padding: 1rem 0;">
            <p style="color: var(--text-secondary); margin-bottom: 1.5rem; font-size: 0.95rem; line-height: 1.5;">
                Your report card softcopy download was initiated. You can now share this report card using WhatsApp or other resources below:
            </p>
            
            <div style="display: flex; flex-direction: column; gap: 0.75rem; max-width: 320px; margin: 0 auto;">
                <!-- WhatsApp -->
                <a href="${whatsappUrl}" target="_blank" class="btn-primary" style="background: #25D366; border: none; font-size: 0.9rem; justify-content: center; width: 100%; text-decoration: none; display: flex; align-items: center; gap: 0.5rem;">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" style="width: 18px; height: 18px;">
                        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.003 5.419 5.422.002 12.005.002c3.19.001 6.189 1.242 8.443 3.498 2.256 2.258 3.493 5.257 3.493 8.448 0 6.582-5.42 11.999-12.003 11.999-1.999-.001-3.962-.515-5.698-1.498L0 24zm6.59-4.817c1.6.953 3.42 1.457 5.28 1.458 5.432 0 9.848-4.417 9.852-9.853.002-2.632-1.02-5.105-2.88-6.968C16.98 1.957 14.509.932 11.88.932c-5.437 0-9.854 4.416-9.859 9.852-.001 1.838.48 3.633 1.393 5.215L2.39 21.65l5.257-1.383c1.55.845 3.297 1.29 5.08 1.29.006 0 .012 0 .018 0zm9.957-6.814c-.267-.134-1.586-.782-1.832-.872-.247-.09-.427-.134-.607.134-.18.267-.697.872-.852 1.05-.154.179-.31.2-.577.067-.267-.134-1.13-.416-2.152-1.328-.795-.71-1.332-1.587-1.488-1.854-.156-.267-.016-.411.117-.544.12-.119.267-.312.4-.467.133-.156.178-.267.267-.445.09-.178.044-.334-.022-.467-.067-.134-.607-1.46-.832-2.003-.22-.528-.46-.456-.63-.465-.164-.008-.352-.01-.54-.01-.188 0-.493.07-.75.352-.257.283-.984.962-.984 2.345 0 1.383 1.006 2.716 1.148 2.9.14.184 1.98 3.023 4.795 4.238.67.29 1.192.463 1.6.593.673.214 1.285.184 1.768.112.538-.08 1.586-.647 1.81-1.27.224-.624.224-1.157.157-1.27-.067-.113-.247-.18-.513-.314z"/>
                    </svg>
                    Send to WhatsApp
                </a>
                
                <!-- Email -->
                <a href="${mailtoUrl}" class="btn-primary" style="background: #ea4335; border: none; font-size: 0.9rem; justify-content: center; width: 100%; text-decoration: none; display: flex; align-items: center; gap: 0.5rem;">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" style="width: 18px; height: 18px;">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    Send via Email
                </a>
                
                <!-- Native device Share (if supported) -->
                <button id="btn-native-share" class="btn-primary" style="background: var(--primary); font-size: 0.9rem; justify-content: center; width: 100%; display: flex; align-items: center; gap: 0.5rem; border: none;">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" style="width: 18px; height: 18px;">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M8.684 10.742l4.684-2.77c.307-.18.717-.077.9.23.178.307.076.717-.23.9l-4.684 2.77a.604.604 0 00-.23.9l4.684 2.77c.306.18.408.59.23.9-.178.306-.59.408-.9.23l-4.684-2.77a1.996 1.996 0 010-3.46z" />
                    </svg>
                    System Share Menu
                </button>
                
                <!-- Copy Report Card Link -->
                <button id="btn-copy-share-link" class="btn-primary" style="background: var(--secondary); font-size: 0.9rem; justify-content: center; width: 100%; display: flex; align-items: center; gap: 0.5rem; border: none;">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" style="width: 18px; height: 18px;">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m-6 4h10m-5-5v10" />
                    </svg>
                    Copy Link URL
                </button>
            </div>
        </div>
    `;

    // Show inside our premium modal
    showSuccessModal(`Share Report Card`, modalHTML, false);

    // Register button event handlers inside the modal after render
    setTimeout(() => {
        const nativeBtn = document.getElementById('btn-native-share');
        const copyBtn = document.getElementById('btn-copy-share-link');

        if (nativeBtn) {
            if (!navigator.share) {
                nativeBtn.style.display = 'none'; // hide button if browser doesn't support Web Share API
            } else {
                nativeBtn.addEventListener('click', () => {
                    navigator.share({
                        title: `${data.student_name} - ${data.term} Report Card`,
                        text: shareText,
                        url: shareUrl
                    }).catch(err => console.log("Native share error:", err));
                });
            }
        }

        if (copyBtn) {
            copyBtn.addEventListener('click', () => {
                navigator.clipboard.writeText(shareUrl)
                    .then(() => {
                        const originalText = copyBtn.innerHTML;
                        copyBtn.innerHTML = `
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" style="width: 18px; height: 18px;">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                            Link Copied!
                        `;
                        copyBtn.style.background = "var(--success)";
                        setTimeout(() => {
                            copyBtn.innerHTML = originalText;
                            copyBtn.style.background = "var(--secondary)";
                        }, 2000);
                    })
                    .catch(err => {
                        console.error("Clipboard copy error:", err);
                        alert("Could not copy link automatically. Please select it from here: " + shareUrl);
                    });
            });
        }
    }, 100);
}

// Student Fee search and payment ledger display handler
function initFeeSearch() {
    const feeSearchInput = document.getElementById('fee-search-input');
    const feeSearchBtn = document.getElementById('fee-search-btn');
    const feeSearchPlaceholder = document.getElementById('fee-search-placeholder');
    const feeSelectionBox = document.getElementById('fee-selection-box');
    const feeSelectionOptions = document.getElementById('fee-selection-options');
    const feeDetailsContainer = document.getElementById('fee-details-container');

    const feeStudentName = document.getElementById('fee-student-name');
    const feeStudentRoll = document.getElementById('fee-student-roll');
    const feeStudentGrade = document.getElementById('fee-student-grade-badge');

    const feeStudentTotal = document.getElementById('fee-student-total');
    const feeStudentPaid = document.getElementById('fee-student-paid');
    const feeStudentPending = document.getElementById('fee-student-pending');

    const feeLedgerResults = document.getElementById('fee-ledger-results');
    const feeSummaryOutstanding = document.getElementById('fee-summary-outstanding');
    const feeSummaryNet = document.getElementById('fee-summary-net');

    if (!feeSearchBtn || !feeSearchInput) return;

    // Helper to render ledger details for a selected student
    function loadStudentLedger(student) {
        // Formatted name and roll number
        const nameVal = formatNameToInitials(student.name);
        const rollVal = formatRollId(student.roll_id);
        const isUnpaid = student.fee_status && student.fee_status.toLowerCase() === 'unpaid';

        // Update student identification headers
        if (feeStudentName) feeStudentName.textContent = nameVal;
        if (feeStudentRoll) feeStudentRoll.textContent = rollVal;
        if (feeStudentGrade) feeStudentGrade.textContent = student.grade_section;

        // Dynamic Fee calculations
        const totalVal = 3500.00;
        const pendingVal = isUnpaid ? 2000.00 : 0.00;
        const paidVal = totalVal - pendingVal;

        if (feeStudentTotal) feeStudentTotal.textContent = `₹${totalVal.toFixed(2)}`;
        if (feeStudentPaid) feeStudentPaid.textContent = `₹${paidVal.toFixed(2)}`;
        if (feeStudentPending) feeStudentPending.textContent = `₹${pendingVal.toFixed(2)}`;

        // Dynamic Payment summary panel (read-only viewable)
        if (feeSummaryOutstanding) feeSummaryOutstanding.textContent = `₹${pendingVal.toFixed(2)}`;
        if (feeSummaryNet) feeSummaryNet.textContent = `₹${pendingVal.toFixed(2)}`;

        // Dynamic Ledger details rows
        if (feeLedgerResults) {
            feeLedgerResults.innerHTML = `
                <tr>
                    <td>Tuition Fee (Installment 1)</td>
                    <td><strong>₹1,500.00</strong></td>
                    <td><span class="status paid">Cleared</span></td>
                </tr>
                <tr>
                    <td>Tuition Fee (Installment 2)</td>
                    <td><strong>₹1,500.00</strong></td>
                    <td><span class="status ${isUnpaid ? 'pending' : 'paid'}">${isUnpaid ? 'Unpaid' : 'Cleared'}</span></td>
                </tr>
                <tr>
                    <td>Extracurricular Activity Fee</td>
                    <td><strong>₹500.00</strong></td>
                    <td><span class="status ${isUnpaid ? 'pending' : 'paid'}">${isUnpaid ? 'Unpaid' : 'Cleared'}</span></td>
                </tr>
            `;
        }

        // Display panel transitions
        if (feeSearchPlaceholder) feeSearchPlaceholder.style.display = 'none';
        if (feeSelectionBox) feeSelectionBox.style.display = 'none';
        if (feeDetailsContainer) feeDetailsContainer.style.display = 'block';
    }

    // Trigger Search
    function performFeeSearch() {
        const query = feeSearchInput.value.trim().replace('#', '');
        if (!query) {
            // Restore placeholder state
            if (feeDetailsContainer) feeDetailsContainer.style.display = 'none';
            if (feeSelectionBox) feeSelectionBox.style.display = 'none';
            if (feeSearchPlaceholder) feeSearchPlaceholder.style.display = 'block';
            return;
        }

        // Show loading state
        if (feeDetailsContainer) feeDetailsContainer.style.display = 'none';
        if (feeSelectionBox) feeSelectionBox.style.display = 'none';
        if (feeSearchPlaceholder) {
            feeSearchPlaceholder.style.display = 'block';
            feeSearchPlaceholder.innerHTML = `
                <div class="loading-spinner" style="margin: 0 auto 0.75rem auto; width: 28px; height: 28px; border: 3px solid var(--border); border-top-color: var(--primary); border-radius: 50%;"></div>
                Searching accounts database ledger...
            `;
        }

        fetch(`/api/search-students/?q=${encodeURIComponent(query)}`)
            .then(res => res.json())
            .then(data => {
                // Restore placeholder default text wrapper structure
                if (feeSearchPlaceholder) {
                    feeSearchPlaceholder.innerHTML = `
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 48px; height: 48px; color: var(--text-muted); margin-bottom: 1rem; opacity: 0.7; display: block; margin-left: auto; margin-right: auto;">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.637 10.637z" />
                        </svg>
                        <p style="font-size: 0.95rem; font-weight: 500;">Please search for a student above to access their fee ledger and statement details.</p>
                    `;
                }

                if (data.status === 'success' && data.results.length > 0) {
                    const results = data.results;
                    
                    if (results.length === 1) {
                        // Direct load if exactly 1 match
                        loadStudentLedger(results[0]);
                    } else {
                        // Show selector list if multiple matches (common searches)
                        if (feeSearchPlaceholder) feeSearchPlaceholder.style.display = 'none';
                        if (feeSelectionOptions) {
                            feeSelectionOptions.innerHTML = '';
                            results.forEach(student => {
                                const btn = document.createElement('button');
                                btn.className = 'btn-primary';
                                btn.style.background = 'var(--surface)';
                                btn.style.border = '1px solid var(--border)';
                                btn.style.color = 'var(--text-primary)';
                                btn.style.padding = '0.75rem 1.25rem';
                                btn.style.textAlign = 'left';
                                btn.style.justifyContent = 'flex-start';
                                btn.style.width = '100%';
                                btn.style.fontFamily = 'inherit';
                                btn.style.fontSize = '0.9rem';
                                btn.style.cursor = 'pointer';
                                btn.style.transition = 'var(--transition)';

                                const nameVal = formatNameToInitials(student.name);
                                const rollVal = formatRollId(student.roll_id);

                                btn.innerHTML = `
                                    <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
                                        <div>
                                            <strong>${nameVal}</strong> (Roll ID: ${rollVal}) | Section: ${student.grade_section}
                                        </div>
                                        <span class="status ${student.fee_status.toLowerCase() === 'cleared' ? 'paid' : 'pending'}" style="margin-left: 1rem;">
                                            ${student.fee_status}
                                        </span>
                                    </div>
                                `;

                                // Hover effects styled dynamically
                                btn.addEventListener('mouseenter', () => {
                                    btn.style.background = 'var(--primary-light)';
                                    btn.style.borderColor = 'var(--primary)';
                                });
                                btn.addEventListener('mouseleave', () => {
                                    btn.style.background = 'var(--surface)';
                                    btn.style.borderColor = 'var(--border)';
                                });

                                // Click event to select and load ledger
                                btn.addEventListener('click', () => {
                                    loadStudentLedger(student);
                                });

                                feeSelectionOptions.appendChild(btn);
                            });
                        }
                        if (feeSelectionBox) feeSelectionBox.style.display = 'block';
                    }
                } else {
                    if (feeSearchPlaceholder) {
                        feeSearchPlaceholder.innerHTML = `
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 48px; height: 48px; color: #ef4444; margin-bottom: 1rem; opacity: 0.8; display: block; margin-left: auto; margin-right: auto;">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                            </svg>
                            <p style="font-size: 0.95rem; font-weight: 600; color: #ef4444;">No ledger records found for "${query}". Try searching another student profile.</p>
                        `;
                    }
                }
            })
            .catch(err => {
                console.error(err);
                if (feeSearchPlaceholder) {
                    feeSearchPlaceholder.innerHTML = `
                        <p style="color: #ef4444; font-weight: 700; text-align: center;">Network error contacting accounts server ledger.</p>
                    `;
                }
            });
    }

    if (feeSearchBtn) {
        feeSearchBtn.addEventListener('click', performFeeSearch);
    }
    if (feeSearchInput) {
        feeSearchInput.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') {
                performFeeSearch();
            }
        });
    }
}

// Academic Directory Data (TN Syllabus outline and Weekly timetables)
const academicDirectoryData = {
    // 6th Std
    "6": {
        syllabus: [
            { title: "Tamil", code: "TML-06", class: "lang-subject", units: ["Unit 1: அமுதென்று பேர் (இன்பத்தமிழ், தமிழ்க்கும்மி)", "Unit 2: இயற்கை இன்பம் (சிலப்பதிகாரம், காணி நிலம்)", "Unit 3: அறிவியல் தொழில்நுட்பம் (அறிவியல் ஆத்திசூடி)"] },
            { title: "English", code: "ENG-06", class: "lang-subject", units: ["Unit 1: Prose - Sea Turtles, Poem - The Crocodile", "Unit 2: Prose - When the Trees Walked, Poem - Trees", "Unit 3: Prose - A Visitor from Distant Lands, Play - Owlie"] },
            { title: "Mathematics", code: "MAT-06", class: "math-subject", units: ["Unit 1: Numbers & Fractions", "Unit 2: Algebra - Basic Concepts", "Unit 3: Ratio and Proportion, Geometry"] },
            { title: "Science", code: "SCI-06", class: "science-subject", units: ["Unit 1: Measurement & Motion", "Unit 2: Matter Around Us & Atoms", "Unit 3: Living World of Plants & Animals"] },
            { title: "Social Science", code: "SOC-06", class: "social-subject", units: ["Unit 1: History - What is History?, Indus Civilisation", "Unit 2: Geography - Universe & Solar System", "Unit 3: Civics - Understanding Diversity, Equality"] },
            { title: "Physical Education", code: "PED-06", class: "pe-subject", units: ["Unit 1: Health & Personal Hygiene", "Unit 2: Basic Athletics & Track Rules", "Unit 3: Interactive Team Play & Physical Fitness"] }
        ],
        timetable: {
            "Monday": ["Tamil", "English", "Mathematics", "Science", "Social Science", "Tamil"],
            "Tuesday": ["Mathematics", "Tamil", "English", "Social Science", "Science", "Mathematics"],
            "Wednesday": ["English", "Science", "Tamil", "Mathematics", "PT (PE Class)", "Social Science"],
            "Thursday": ["Social Science", "Mathematics", "Science", "Tamil", "English", "Science"],
            "Friday": ["Tamil", "English", "Mathematics", "Social Science", "Science", "English"]
        }
    },
    // 7th Std
    "7": {
        syllabus: [
            { title: "Tamil", code: "TML-07", class: "lang-subject", units: ["Unit 1: அமுதத்தமிழ் (எங்கள் தமிழ், ஒன்றல்ல இரண்டல்ல)", "Unit 2: அணிநிழல் காடு (காடு, அப்படியே நிற்கட்டும் அந்த மரம்)", "Unit 3: நாட்டுப்புறக் கலைகள் (தொழில் ஆகுபெயர்)"] },
            { title: "English", code: "ENG-07", class: "lang-subject", units: ["Unit 1: Prose - Eidgah, Poem - The Computer Swallowed Grandma", "Unit 2: Prose - The Wind on Haunted Hill, Poem - Listen to the Wind", "Unit 3: Prose - A Prayer for the Seller, Play - Red Headed League"] },
            { title: "Mathematics", code: "MAT-07", class: "math-subject", units: ["Unit 1: Number System (Integers)", "Unit 2: Measurements - Area & Perimeter", "Unit 3: Algebra - Expressions & Equations"] },
            { title: "Science", code: "SCI-07", class: "science-subject", units: ["Unit 1: Measurement & Heat", "Unit 2: Electricity & Light", "Unit 3: Cell Biology & Human Organs"] },
            { title: "Social Science", code: "SOC-07", class: "social-subject", units: ["Unit 1: Medieval India - Sources, Delhi Sultanate", "Unit 2: Geography - Landforms, Interior of Earth", "Unit 3: Civics - State Government, Media & Democracy"] },
            { title: "Physical Education", code: "PED-07", class: "pe-subject", units: ["Unit 1: Daily Warmups & Exercises", "Unit 2: Traditional Games & Yoga Asanas", "Unit 3: Speed, Agility, and Stamina Training"] }
        ],
        timetable: {
            "Monday": ["English", "Mathematics", "Science", "Social Science", "Tamil", "English"],
            "Tuesday": ["Tamil", "English", "Mathematics", "Science", "Social Science", "Tamil"],
            "Wednesday": ["Mathematics", "Science", "Tamil", "English", "Social Science", "Mathematics"],
            "Thursday": ["Social Science", "Mathematics", "Science", "Tamil", "English", "PT (PE Class)"],
            "Friday": ["Tamil", "English", "Mathematics", "Social Science", "Science", "Social Science"]
        }
    },
    // 8th Std
    "8": {
        syllabus: [
            { title: "Tamil", code: "TML-08", class: "lang-subject", units: ["Unit 1: தமிழ் இன்பம் (தமிழ்மொழி வாழ்த்து, தமிழ்மொழி மரபு)", "Unit 2: ஈடில்லா இயற்கை (ஓடை, கோணக்காத்துப் பாட்டு)", "Unit 3: உடலோம்பல் (நோய் தீர்க்கும் மூலிகைகள்)"] },
            { title: "English", code: "ENG-08", class: "lang-subject", units: ["Unit 1: Prose - Special Prize, Poem - My Hobby", "Unit 2: Prose - Friendship, Poem - Lessons in Life", "Unit 3: Prose - Sir Isaac Newton, Play - Crossing the River"] },
            { title: "Mathematics", code: "MAT-08", class: "math-subject", units: ["Unit 1: Rational Numbers", "Unit 2: Measurements - Cubes & Roots", "Unit 3: Geometry & Algebra Practice"] },
            { title: "Science", code: "SCI-08", class: "science-subject", units: ["Unit 1: Sound & Force", "Unit 2: Matter Around Us & Coal", "Unit 3: Plant Kingdom & Microorganisms"] },
            { title: "Social Science", code: "SOC-08", class: "social-subject", units: ["Unit 1: History - Advent of the Europeans, From Trade to Territory", "Unit 2: Geography - Rocks & Soils, Weather & Climate", "Unit 3: Civics - How State Government Works, Citizen Duties"] },
            { title: "Physical Education", code: "PED-08", class: "pe-subject", units: ["Unit 1: High Jump & Long Jump Athletics", "Unit 2: Volleyball & Throwball Techniques", "Unit 3: Core Strength & Endurance Drills"] }
        ],
        timetable: {
            "Monday": ["Science", "Social Science", "Tamil", "PT (PE Class)", "English", "Mathematics"],
            "Tuesday": ["Mathematics", "Tamil", "English", "Science", "Social Science", "Mathematics"],
            "Wednesday": ["Tamil", "English", "Mathematics", "Science", "Social Science", "Tamil"],
            "Thursday": ["English", "Science", "Tamil", "Mathematics", "Social Science", "English"],
            "Friday": ["Social Science", "Mathematics", "Science", "Tamil", "English", "Science"]
        }
    },
    // 9th Std
    "9": {
        syllabus: [
            { title: "Tamil", code: "TML-09", class: "lang-subject", units: ["Unit 1: அமுதத்தமிழ் (திராவிட மொழிக்குடும்பம், தமிழோவியம்)", "Unit 2: நீரின்றி அமையாது உலகு (பட்டமரம், தண்ணீர்)", "Unit 3: உள்ளம் பெருங்கோயில் (மணிமேகலை, சிற்பக்கலை)"] },
            { title: "English", code: "ENG-09", class: "lang-subject", units: ["Unit 1: Prose - Learning the Game, Poem - Stopping by Woods", "Unit 2: Prose - I Can't Climb Trees Anymore, Poem - A Poison Tree", "Unit 3: Prose - Old Man River, Play - The Little Girl"] },
            { title: "Mathematics", code: "MAT-09", class: "math-subject", units: ["Unit 1: Set Language & Real Numbers", "Unit 2: Algebra - Polynomials & Coordinate Geometry", "Unit 3: Trigonometry & Mensuration Formulas"] },
            { title: "Science", code: "SCI-09", class: "science-subject", units: ["Unit 1: Measurement & Motion", "Unit 2: Fluids, Work, Energy, and Power", "Unit 3: Organization of Tissues & Animal Behavior"] },
            { title: "Social Science", code: "SOC-09", class: "social-subject", units: ["Unit 1: Evolution of Humans, Ancient Civilisations", "Unit 2: Lithosphere, Atmosphere & Hydrosphere", "Unit 3: Forms of Govt & Democracy, Election & Judiciary"] },
            { title: "Physical Education", code: "PED-09", class: "pe-subject", units: ["Unit 1: Football & Basketball Skills", "Unit 2: Yoga, Meditation & Flexibility Exercises", "Unit 3: Tournament Rules & Fair Play Ethics"] }
        ],
        timetable: {
            "Monday": ["Tamil", "English", "Mathematics", "Science", "Social Science", "English"],
            "Tuesday": ["Science", "Tamil", "English", "Mathematics", "PT (PE Class)", "Social Science"],
            "Wednesday": ["Mathematics", "Science", "Tamil", "English", "Social Science", "Mathematics"],
            "Thursday": ["Social Science", "Mathematics", "Science", "Tamil", "English", "Tamil"],
            "Friday": ["English", "Mathematics", "Science", "Social Science", "Tamil", "Science"]
        }
    },
    // 10th Std
    "10": {
        syllabus: [
            { title: "Tamil", code: "TML-10", class: "lang-subject", units: ["Unit 1: அமுதத்தமிழ் (அன்னை மொழியே, தமிழ் சொல்வளம்)", "Unit 2: உயிரின் ஓசை (கேட்டவர் மகிழப் பாடிய பாடல்)", "Unit 3: கூட்டாஞ்சோறு (விருந்து போற்றுதும், கரிசல் இலக்கியம்)"] },
            { title: "English", code: "ENG-10", class: "lang-subject", units: ["Unit 1: Prose - His First Flight, Poem - Life", "Unit 2: Prose - The Tempest, Poem - The Grumble Family", "Unit 3: Prose - The Attire, Poem - I am Every Woman"] },
            { title: "Mathematics", code: "MAT-10", class: "math-subject", units: ["Unit 1: Relations and Functions", "Unit 2: Numbers and Sequences, Algebra Systems", "Unit 3: Coordinate Geometry, Mensuration & Probability"] },
            { title: "Science", code: "SCI-10", class: "science-subject", units: ["Unit 1: Laws of Motion, Optics, Thermal Physics", "Unit 2: Periodic Classification, Solutions, Carbon Compounds", "Unit 3: Plant Anatomy, Human Anatomy, Life Genetics"] },
            { title: "Social Science", code: "SOC-10", class: "social-subject", units: ["Unit 1: Outbreak of WWI, Rise of Fascism, WWII", "Unit 2: India - Location, Relief & Drainage, Climate & Vegetation", "Unit 3: Indian Constitution, Central Govt, State Govt"] },
            { title: "Physical Education", code: "PED-10", class: "pe-subject", units: ["Unit 1: Match Strategy & Team Leadership", "Unit 2: National Sports Day Track Preparation", "Unit 3: First Aid, Nutrition & Active Lifestyle Habits"] }
        ],
        timetable: {
            "Monday": ["Mathematics", "Tamil", "English", "Social Science", "Science", "Mathematics"],
            "Tuesday": ["Tamil", "English", "Mathematics", "Science", "Social Science", "English"],
            "Wednesday": ["Science", "Social Science", "Tamil", "English", "Mathematics", "Tamil"],
            "Thursday": ["English", "Science", "Tamil", "Mathematics", "Social Science", "Science"],
            "Friday": ["Social Science", "Mathematics", "Science", "Tamil", "English", "PT (PE Class)"]
        }
    },
    // 11th Std Science
    "11_science": {
        syllabus: [
            { title: "Tamil", code: "TML-11-S", class: "lang-subject", units: ["Unit 1: தமிழ்மொழி (யுகத்தின் பாடல், பேச்சுமொழியும் கவிதைமொழியும்)", "Unit 2: இயற்கை மேலாண்மை (ஏதிலிக் குருவிகள், காவிரி)", "Unit 3: கலைநயம் (காவடிச்சிந்து, குறுந்தொகை)"] },
            { title: "English", code: "ENG-11-S", class: "lang-subject", units: ["Unit 1: Prose - The Portrait of a Lady, Poem - Once Upon a Time", "Unit 2: Prose - The Queen of Boxing, Poem - Confessions of a Spectator", "Unit 3: Prose - Forgetting, Poem - Lines Written in Early Spring"] },
            { title: "Mathematics", code: "MAT-11-S", class: "math-subject", units: ["Unit 1: Sets, Relations and Functions", "Unit 2: Basic Algebra & Trigonometry Functions", "Unit 3: Combinatorics, Mathematical Induction, Calculus"] },
            { title: "Physics", code: "PHY-11-S", class: "science-subject", units: ["Unit 1: Nature of Physical World & Measurement", "Unit 2: Kinematics & Laws of Motion, Work, Energy", "Unit 3: Gravitation, Properties of Matter, Thermodynamics"] },
            { title: "Chemistry", code: "CHE-11-S", class: "science-subject", units: ["Unit 1: Basic Concepts & Chemical Calculations", "Unit 2: Quantum Mechanical Model of Atom, Periodic Table", "Unit 3: Hydrogen, Alkali Metals, Gaseous State"] },
            { title: "Computer Science", code: "CSC-11-S", class: "science-subject", units: ["Unit 1: Number Systems, Computer Organization", "Unit 2: Algorithms, C++ Programming Fundamentals", "Unit 3: Control Structures, Object Oriented Concepts"] }
        ],
        timetable: {
            "Monday": ["Physics", "Chemistry", "Mathematics", "English", "Tamil", "PT (PE Class)"],
            "Tuesday": ["Mathematics", "Computer Science", "Physics", "Chemistry", "English", "Tamil"],
            "Wednesday": ["Chemistry", "Physics", "Mathematics", "Computer Science", "Tamil", "English"],
            "Thursday": ["Computer Science", "Mathematics", "Physics", "Chemistry", "English", "Tamil"],
            "Friday": ["Tamil", "English", "Computer Science", "Mathematics", "Physics", "Chemistry"]
        }
    },
    // 11th Std Pure Science
    "11_pure_science": {
        syllabus: [
            { title: "Tamil", code: "TML-11-PS", class: "lang-subject", units: ["Unit 1: தமிழ்மொழி (யுகத்தின் பாடல், பேச்சுமொழியும் கவிதைமொழியும்)", "Unit 2: இயற்கை மேலாண்மை (ஏதிலிக் குருவிகள், காவிரி)", "Unit 3: கலைநயம் (காவடிச்சிந்து, குறுந்தொகை)"] },
            { title: "English", code: "ENG-11-PS", class: "lang-subject", units: ["Unit 1: Prose - The Portrait of a Lady, Poem - Once Upon a Time", "Unit 2: Prose - The Queen of Boxing, Poem - Confessions of a Spectator", "Unit 3: Prose - Forgetting, Poem - Lines Written in Early Spring"] },
            { title: "Physics", code: "PHY-11-PS", class: "science-subject", units: ["Unit 1: Nature of Physical World & Measurement", "Unit 2: Kinematics & Laws of Motion, Work, Energy", "Unit 3: Gravitation, Properties of Matter, Thermodynamics"] },
            { title: "Chemistry", code: "CHE-11-PS", class: "science-subject", units: ["Unit 1: Basic Concepts & Chemical Calculations", "Unit 2: Quantum Mechanical Model of Atom, Periodic Table", "Unit 3: Hydrogen, Alkali Metals, Gaseous State"] },
            { title: "Botany", code: "BOT-11-PS", class: "botany-subject", units: ["Unit 1: Diversity of Living Organisms", "Unit 2: Plant Anatomy & Cell Biology", "Unit 3: Cell Division & Biomolecules"] },
            { title: "Zoology", code: "ZOO-11-PS", class: "zoology-subject", units: ["Unit 1: Animal Kingdom Classifications", "Unit 2: Digestion, Respiration & Body Fluids", "Unit 3: Nervous Coordination & Endocrine Glands"] }
        ],
        timetable: {
            "Monday": ["Physics", "Chemistry", "Botany", "Zoology", "English", "Tamil"],
            "Tuesday": ["Botany", "Zoology", "Physics", "Chemistry", "English", "Tamil"],
            "Wednesday": ["Chemistry", "Physics", "Botany", "Zoology", "PT (PE Class)", "English"],
            "Thursday": ["Zoology", "Botany", "Physics", "Chemistry", "English", "Tamil"],
            "Friday": ["Tamil", "English", "Botany", "Zoology", "Physics", "Chemistry"]
        }
    },
    // 11th Std Arts
    "11_arts": {
        syllabus: [
            { title: "Tamil", code: "TML-11-A", class: "lang-subject", units: ["Unit 1: தமிழ்மொழி (யுகத்தின் பாடல், பேச்சுமொழியும் கவிதைமொழியும்)", "Unit 2: இயற்கை மேலாண்மை (ஏதிலிக் குருவிகள், காவிரி)", "Unit 3: கலைநயம் (காவடிச்சிந்து, குறுந்தொகை)"] },
            { title: "English", code: "ENG-11-A", class: "lang-subject", units: ["Unit 1: Prose - The Portrait of a Lady, Poem - Once Upon a Time", "Unit 2: Prose - The Queen of Boxing, Poem - Confessions of a Spectator", "Unit 3: Prose - Forgetting, Poem - Lines Written in Early Spring"] },
            { title: "Economics", code: "ECO-11-A", class: "arts-subject", units: ["Unit 1: Microeconomics - Basic Problems, Demand", "Unit 2: Production, Cost & Market Equilibrium Structures", "Unit 3: Indian Economy - Five Year Plans & Land Reforms"] },
            { title: "Commerce", code: "COM-11-A", class: "arts-subject", units: ["Unit 1: Historical Background of Commerce in India", "Unit 2: Forms of Business Organizations (Proprietorship, Huf)", "Unit 3: Partnership & Joint Stock Companies"] },
            { title: "Accountancy", code: "ACC-11-A", class: "arts-subject", units: ["Unit 1: Introduction to Accounting - Journal & Ledger", "Unit 2: Trial Balance & Depreciation Accounting", "Unit 3: Single Entry and Bills of Exchange"] },
            { title: "Computer Applications", code: "CAP-11-A", class: "arts-subject", units: ["Unit 1: Multimedia Basics and Desktop Publishing", "Unit 2: Adobe Pagemaker introduction", "Unit 3: Database Concepts & Microsoft Access"] }
        ],
        timetable: {
            "Monday": ["Economics", "Commerce", "Accountancy", "Computer Applications", "English", "Tamil"],
            "Tuesday": ["Commerce", "Accountancy", "Economics", "Computer Applications", "English", "Tamil"],
            "Wednesday": ["Accountancy", "Economics", "Commerce", "Computer Applications", "Tamil", "English"],
            "Thursday": ["Computer Applications", "Economics", "Commerce", "Accountancy", "PT (PE Class)", "Tamil"],
            "Friday": ["Tamil", "English", "Commerce", "Accountancy", "Economics", "Computer Applications"]
        }
    },
    // 12th Std Science
    "12_science": {
        syllabus: [
            { title: "Tamil", code: "TML-12-S", class: "lang-subject", units: ["Unit 1: மொழி (இளந்தமிழே!, தமிழின் தனிப்பெருஞ்சிறப்புகள்)", "Unit 2: அரசு (நெடுநல்வாடை, நால்வகை பொருத்தங்கள்)", "Unit 3: சுற்றம் (விருந்து போற்றுதும், கம்பராமாயணம்)"] },
            { title: "English", code: "ENG-12-S", class: "lang-subject", units: ["Unit 1: Prose - The Two Gentlemen of Verona, Poem - The Castle", "Unit 2: Prose - A Nice Cup of Tea, Poem - Our Casuarina Tree", "Unit 3: Prose - In Celebration of Being Alive, Poem - All the World's a Stage"] },
            { title: "Mathematics", code: "MAT-12-S", class: "math-subject", units: ["Unit 1: Applications of Matrices and Determinants", "Unit 2: Complex Numbers & Theory of Equations", "Unit 3: Vector Algebra, Differential Calculus, Integration"] },
            { title: "Physics", code: "PHY-12-S", class: "science-subject", units: ["Unit 1: Electrostatics & Current Electricity", "Unit 2: Magnetic Effects & Electromagnetic Induction", "Unit 3: Electromagnetic Waves, Optics, Dual Nature of Radiation"] },
            { title: "Chemistry", code: "CHE-12-S", class: "science-subject", units: ["Unit 1: Metallurgy, p-Block & coordination Chemistry", "Unit 2: Solid State, Thermodynamics & Chemical Kinetics", "Unit 3: Surface Chemistry & Organic Nitrogen Compounds"] },
            { title: "Computer Science", code: "CSC-12-S", class: "science-subject", units: ["Unit 1: Functions, Scope & Recursion", "Unit 2: Data Abstraction & Object-Oriented Classes", "Unit 3: Structured Query Language (SQL) & SQLite DB Integration"] }
        ],
        timetable: {
            "Monday": ["Mathematics", "Computer Science", "Physics", "Chemistry", "English", "Tamil"],
            "Tuesday": ["Physics", "Chemistry", "Mathematics", "English", "Tamil", "PT (PE Class)"],
            "Wednesday": ["Computer Science", "Mathematics", "Physics", "Chemistry", "English", "Tamil"],
            "Thursday": ["Chemistry", "Physics", "Mathematics", "Computer Science", "Tamil", "English"],
            "Friday": ["Tamil", "English", "Computer Science", "Mathematics", "Physics", "Chemistry"]
        }
    },
    // 12th Std Pure Science
    "12_pure_science": {
        syllabus: [
            { title: "Tamil", code: "TML-12-PS", class: "lang-subject", units: ["Unit 1: மொழி (இளந்தமிழே!, தமிழின் தனிப்பெருஞ்சிறப்புகள்)", "Unit 2: அரசு (நெடுநல்வாடை, நால்வகை பொருத்தங்கள்)", "Unit 3: சுற்றம் (விருந்து போற்றுதும், கம்பராமாயணம்)"] },
            { title: "English", code: "ENG-12-PS", class: "lang-subject", units: ["Unit 1: Prose - The Two Gentlemen of Verona, Poem - The Castle", "Unit 2: Prose - A Nice Cup of Tea, Poem - Our Casuarina Tree", "Unit 3: Prose - In Celebration of Being Alive, Poem - All the World's a Stage"] },
            { title: "Physics", code: "PHY-12-PS", class: "science-subject", units: ["Unit 1: Electrostatics & Current Electricity", "Unit 2: Magnetic Effects & Electromagnetic Induction", "Unit 3: Electromagnetic Waves, Optics, Dual Nature of Radiation"] },
            { title: "Chemistry", code: "CHE-12-PS", class: "science-subject", units: ["Unit 1: Metallurgy, p-Block & coordination Chemistry", "Unit 2: Solid State, Thermodynamics & Chemical Kinetics", "Unit 3: Surface Chemistry & Organic Nitrogen Compounds"] },
            { title: "Botany", code: "BOT-12-PS", class: "botany-subject", units: ["Unit 1: Reproduction in Plants & Genetics", "Unit 2: Biotechnology - Principles & Applications", "Unit 3: Plant Ecology, Forestry & Phytogeography"] },
            { title: "Zoology", code: "ZOO-12-PS", class: "zoology-subject", units: ["Unit 1: Reproduction in Organisms & Human Health", "Unit 2: Evolution, Genetics & Immunology Systems", "Unit 3: Applied Zoology, Microbes in Human Welfare"] }
        ],
        timetable: {
            "Monday": ["Botany", "Zoology", "Physics", "Chemistry", "English", "Tamil"],
            "Tuesday": ["Physics", "Chemistry", "Botany", "Zoology", "English", "Tamil"],
            "Wednesday": ["Botany", "Zoology", "Physics", "Chemistry", "English", "Tamil"],
            "Thursday": ["Chemistry", "Physics", "Botany", "Zoology", "English", "PT (PE Class)"],
            "Friday": ["Tamil", "English", "Botany", "Zoology", "Physics", "Chemistry"]
        }
    },
    // 12th Std Arts
    "12_arts": {
        syllabus: [
            { title: "Tamil", code: "TML-12-A", class: "lang-subject", units: ["Unit 1: மொழி (இளந்தமிழே!, தமிழின் தனிப்பெருஞ்சிறப்புகள்)", "Unit 2: அரசு (நெடுநல்வாடை, நால்வகை பொருத்தங்கள்)", "Unit 3: சுற்றம் (விருந்து போற்றுதும், கம்பராமாயணம்)"] },
            { title: "English", code: "ENG-12-A", class: "lang-subject", units: ["Unit 1: Prose - The Two Gentlemen of Verona, Poem - The Castle", "Unit 2: Prose - A Nice Cup of Tea, Poem - Our Casuarina Tree", "Unit 3: Prose - In Celebration of Being Alive, Poem - All the World's a Stage"] },
            { title: "Economics", code: "ECO-12-A", class: "arts-subject", units: ["Unit 1: Macroeconomics - National Income, Employment", "Unit 2: Banking, Monetary Policy & Fiscal Economics", "Unit 3: International Economics, Economic Integration"] },
            { title: "Commerce", code: "COM-12-A", class: "arts-subject", units: ["Unit 1: Principles of Modern Management", "Unit 2: Financial Markets & Stock Exchange operations", "Unit 3: Human Resource Management & Consumer Rights"] },
            { title: "Accountancy", code: "ACC-12-A", class: "arts-subject", units: ["Unit 1: Accounts from Incomplete Records", "Unit 2: Accounts of Not-for-Profit Organisations", "Unit 3: Partnership Admission, Retirement & Dissolution"] },
            { title: "Computer Applications", code: "CAP-12-A", class: "arts-subject", units: ["Unit 1: PageMaker, Multimedia & Vector Drawing", "Unit 2: Web Development - PHP & MySQL integration", "Unit 3: E-Commerce, Computer Networks & Cyber Security"] }
        ],
        timetable: {
            "Monday": ["Commerce", "Accountancy", "Economics", "Computer Applications", "English", "Tamil"],
            "Tuesday": ["Economics", "Commerce", "Accountancy", "Computer Applications", "English", "Tamil"],
            "Wednesday": ["Accountancy", "Economics", "Commerce", "Computer Applications", "Tamil", "English"],
            "Thursday": ["Computer Applications", "Economics", "Commerce", "Accountancy", "English", "Tamil"],
            "Friday": ["Tamil", "English", "Commerce", "Accountancy", "PT (PE Class)", "Computer Applications"]
        }
    }
};

const subjectTeachers = {
    "Tamil": "Mrs. Anandhi",
    "English": "Mrs. Sarah Jenkins",
    "Mathematics": "Mr. Ramanujam",
    "Science": "Dr. Albert Ross",
    "Social Science": "Prof. Dave Carter",
    "PT (PE Class)": "Mr. K. Mani (Physical Director)",
    "Physics": "Dr. Albert Ross",
    "Chemistry": "Dr. Radha Krishnan",
    "Computer Science": "Mr. Srinivasan",
    "Botany": "Dr. Venkatraman",
    "Zoology": "Dr. Shalini",
    "Economics": "Prof. Dave Carter",
    "Commerce": "Mr. Gurumurthy",
    "Accountancy": "Mrs. Lakshmi",
    "Computer Applications": "Mr. Srinivasan"
};

// Academic Syllabus & Timetable Directory Initialization
function initAcademicDirectory() {
    const gradePills = document.querySelectorAll('.academic-grade-pill');
    const streamPills = document.querySelectorAll('.academic-stream-pill');
    const streamContainer = document.getElementById('academic-stream-container');
    const toggleSyllabusBtn = document.getElementById('academic-toggle-syllabus');
    const toggleTimetableBtn = document.getElementById('academic-toggle-timetable');
    
    let currentGrade = "6";
    let currentStream = "science";
    let currentView = "syllabus"; // syllabus or timetable

    if (!gradePills.length) return;

    // Helper to render the appropriate view
    function updateDisplay() {
        const displayKey = (currentGrade === "11" || currentGrade === "12") 
            ? `${currentGrade}_${currentStream}` 
            : currentGrade;

        if (currentView === "syllabus") {
            renderAcademicSyllabus(displayKey);
        } else {
            renderAcademicTimetable(displayKey);
        }
    }

    // Toggle between Syllabus and Timetable views
    if (toggleSyllabusBtn && toggleTimetableBtn) {
        toggleSyllabusBtn.addEventListener('click', () => {
            toggleSyllabusBtn.classList.add('active');
            toggleSyllabusBtn.style.background = 'var(--primary)';
            toggleSyllabusBtn.style.color = 'white';

            toggleTimetableBtn.classList.remove('active');
            toggleTimetableBtn.style.background = 'transparent';
            toggleTimetableBtn.style.color = 'var(--text-secondary)';

            currentView = "syllabus";
            updateDisplay();
        });

        toggleTimetableBtn.addEventListener('click', () => {
            toggleTimetableBtn.classList.add('active');
            toggleTimetableBtn.style.background = 'var(--primary)';
            toggleTimetableBtn.style.color = 'white';

            toggleSyllabusBtn.classList.remove('active');
            toggleSyllabusBtn.style.background = 'transparent';
            toggleSyllabusBtn.style.color = 'var(--text-secondary)';

            currentView = "timetable";
            updateDisplay();
        });
    }

    // Bind grade pills
    gradePills.forEach(pill => {
        pill.addEventListener('click', () => {
            gradePills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            currentGrade = pill.getAttribute('data-grade');

            // Show stream selector for 11th and 12th
            if (currentGrade === "11" || currentGrade === "12") {
                if (streamContainer) streamContainer.style.display = 'block';
            } else {
                if (streamContainer) streamContainer.style.display = 'none';
            }

            updateDisplay();
        });
    });

    // Bind stream pills
    streamPills.forEach(pill => {
        pill.addEventListener('click', () => {
            streamPills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            currentStream = pill.getAttribute('data-stream');

            updateDisplay();
        });
    });

    // Initial render
    updateDisplay();
}

function renderAcademicSyllabus(key) {
    const displayPanel = document.getElementById('academic-directory-display');
    if (!displayPanel) return;

    const data = academicDirectoryData[key];
    if (!data) {
        displayPanel.innerHTML = '<p style="text-align: center; color: var(--text-muted);">Syllabus not available.</p>';
        return;
    }

    let cardsHTML = '<div class="syllabus-grid">';
    data.syllabus.forEach(sub => {
        const unitsList = sub.units.map(unit => `<li>${unit}</li>`).join('');
        cardsHTML += `
            <div class="syllabus-card ${sub.class}">
                <div class="syllabus-subject-header">
                    <span class="syllabus-subject-title">${sub.title}</span>
                    <span class="syllabus-subject-code">${sub.code}</span>
                </div>
                <ul class="syllabus-unit-list">
                    ${unitsList}
                </ul>
            </div>
        `;
    });
    cardsHTML += '</div>';

    displayPanel.innerHTML = cardsHTML;
}

function renderAcademicTimetable(key) {
    const displayPanel = document.getElementById('academic-directory-display');
    if (!displayPanel) return;

    const data = academicDirectoryData[key];
    if (!data) {
        displayPanel.innerHTML = '<p style="text-align: center; color: var(--text-muted);">Timetable not available.</p>';
        return;
    }

    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    const periodHeaders = [
        "Period 1<span class='timetable-time'>08:30 - 09:30</span>",
        "Period 2<span class='timetable-time'>09:45 - 10:45</span>",
        "Period 3<span class='timetable-time'>11:00 - 12:00</span>",
        "Lunch Break<span class='timetable-time'>12:00 - 12:45</span>",
        "Period 4<span class='timetable-time'>12:45 - 01:45</span>",
        "Period 5<span class='timetable-time'>02:00 - 03:00</span>",
        "Period 6<span class='timetable-time'>03:15 - 04:00</span>"
    ];

    let tableHTML = `
        <div class="timetable-wrapper" style="animation: fadeInQuote 0.4s ease-out;">
            <table class="timetable-table">
                <thead>
                    <tr>
                        <th style="background: var(--primary);">Day / Time</th>
                        ${periodHeaders.map(hdr => `<th>${hdr}</th>`).join('')}
                    </tr>
                </thead>
                <tbody>
    `;

    days.forEach(day => {
        tableHTML += `<tr><td style="font-weight: 700; background: var(--background); text-align: left; padding-left: 1.25rem; font-family: 'Outfit', sans-serif;">${day}</td>`;
        
        const schedule = data.timetable[day] || [];
        
        // Render Period 1, 2, 3
        for (let i = 0; i < 3; i++) {
            const sub = schedule[i] || "-";
            const isPT = sub.toLowerCase().includes("pt");
            const teacher = isPT ? "" : (subjectTeachers[sub] || "Faculty");
            const ptClass = isPT ? "class='pt-class-badge'" : "";
            
            tableHTML += `
                <td ${ptClass}>
                    <span class="timetable-subject">${sub}</span>
                    ${teacher ? `<span class="timetable-teacher">${teacher}</span>` : ""}
                </td>
            `;
        }
        
        // Render Lunch Break
        tableHTML += `<td class="lunch-break-cell">LUNCH</td>`;
        
        // Render Period 4, 5, 6
        for (let i = 3; i < 6; i++) {
            const sub = schedule[i] || "-";
            const isPT = sub.toLowerCase().includes("pt");
            const teacher = isPT ? "" : (subjectTeachers[sub] || "Faculty");
            const ptClass = isPT ? "class='pt-class-badge'" : "";
            
            tableHTML += `
                <td ${ptClass}>
                    <span class="timetable-subject">${sub}</span>
                    ${teacher ? `<span class="timetable-teacher">${teacher}</span>` : ""}
                </td>
            `;
        }
        
        tableHTML += '</tr>';
    });

    tableHTML += `
                </tbody>
            </table>
        </div>
    `;

    displayPanel.innerHTML = tableHTML;
}


