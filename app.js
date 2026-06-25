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

// Document Ready
document.addEventListener('DOMContentLoaded', () => {
    initQuotes();
    initTabs();
    initForms();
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
        // Simple fade out transition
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

// Tab Navigation Logic
function initTabs() {
    const menuItems = document.querySelectorAll('.menu-item');
    const tabContents = document.querySelectorAll('.erp-tab-content');

    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            const tabId = item.getAttribute('data-tab');

            // Remove active class from menu items
            menuItems.forEach(btn => btn.classList.remove('active'));
            // Remove active class from content sections
            tabContents.forEach(tab => tab.classList.remove('active'));

            // Add active class to clicked item and corresponding tab
            item.classList.add('active');
            const targetTab = document.getElementById(`tab-${tabId}`);
            if (targetTab) {
                targetTab.classList.add('active');
                
                // Smooth scroll to the ERP container to bring it into view if hidden
                const yOffset = -120; 
                const y = targetTab.getBoundingClientRect().top + window.pageYOffset + yOffset;
                window.scrollTo({top: y, behavior: 'smooth'});
            }
        });
    });
}

// Form Interactions & Custom Modals
function initForms() {
    // 1. Admission Form Submission
    const admissionForm = document.getElementById('admission-form');
    if (admissionForm) {
        admissionForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const studentName = document.getElementById('adm-student-name').value;
            const grade = document.getElementById('adm-grade').value;
            
            showSuccessModal(
                "Admission Application Submitted!",
                `Thank you for applying. We have registered <strong>${studentName}</strong> for Grade/Class <strong>${grade}</strong>. Our admissions officer will contact you shortly!`
            );
            admissionForm.reset();
        });
    }

    // 2. Fees Payment
    const payFeesBtn = document.getElementById('pay-fees-btn');
    if (payFeesBtn) {
        payFeesBtn.addEventListener('click', () => {
            showSuccessModal(
                "Payment Portal Initiated",
                "You are being redirected to the secure fee payment gateway. Transaction ID: TXN-" + Math.floor(Math.random() * 900000 + 100000)
            );
        });
    }

    // 3. Leave Application Form
    const leaveForm = document.getElementById('leave-form');
    if (leaveForm) {
        leaveForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const leaveType = document.getElementById('leave-type').value;
            const startDate = document.getElementById('leave-start').value;
            
            showSuccessModal(
                "Leave Request Registered",
                `Your request for <strong>${leaveType}</strong> starting on <strong>${startDate}</strong> has been submitted to the Class Teacher for approval.`
            );
            leaveForm.reset();
        });
    }

    // 4. Communication Chat Form
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const chatMessages = document.getElementById('chat-messages');

    if (chatForm && chatInput && chatMessages) {
        chatForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const msgText = chatInput.value.trim();
            if (!msgText) return;

            // Add user message
            const userMsg = document.createElement('div');
            userMsg.style.display = 'flex';
            userMsg.style.flexDirection = 'column';
            userMsg.style.alignItems = 'flex-end';
            userMsg.style.marginBottom = '1rem';
            userMsg.innerHTML = `
                <div style="background: var(--primary); color: white; padding: 0.65rem 1rem; border-radius: var(--radius-md) var(--radius-md) 0 var(--radius-md); font-size: 0.9rem; max-width: 80%;">
                    ${msgText}
                </div>
                <span style="font-size: 0.7rem; color: var(--text-muted); margin-top: 0.25rem;">Just now - Sent</span>
            `;
            chatMessages.appendChild(userMsg);
            chatInput.value = '';
            
            // Scroll chat to bottom
            chatMessages.scrollTop = chatMessages.scrollHeight;

            // Simulated Teacher Auto Reply after 1 second
            setTimeout(() => {
                const teacherReply = document.createElement('div');
                teacherReply.style.display = 'flex';
                teacherReply.style.flexDirection = 'column';
                teacherReply.style.alignItems = 'flex-start';
                teacherReply.style.marginBottom = '1rem';
                teacherReply.innerHTML = `
                    <div style="background: var(--background); border: 1px solid var(--border); color: var(--text-primary); padding: 0.65rem 1rem; border-radius: var(--radius-md) var(--radius-md) var(--radius-md) 0; font-size: 0.9rem; max-width: 80%;">
                        Understood. I will review this matter and update the parent portal database. Thank you for reaching out.
                    </div>
                    <span style="font-size: 0.7rem; color: var(--text-muted); margin-top: 0.25rem;">Mrs. Sarah Jenkins (Class Teacher) - Online</span>
                `;
                chatMessages.appendChild(teacherReply);
                chatMessages.scrollTop = chatMessages.scrollHeight;
            }, 1000);
        });
    }

    // Modal Close Trigger
    const closeModalBtn = document.getElementById('modal-close-btn');
    const modalOverlay = document.getElementById('modal-overlay');
    if (closeModalBtn && modalOverlay) {
        closeModalBtn.addEventListener('click', hideSuccessModal);
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) hideSuccessModal();
        });
    }
}

// Show/Hide Success Modal
function showSuccessModal(title, bodyHTML) {
    const modalOverlay = document.getElementById('modal-overlay');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');

    if (!modalOverlay || !modalTitle || !modalBody) return;

    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHTML;
    modalOverlay.classList.add('active');
}

function hideSuccessModal() {
    const modalOverlay = document.getElementById('modal-overlay');
    if (modalOverlay) {
        modalOverlay.classList.remove('active');
    }
}

// Extra interactivity for floating cards
function selectFeatureCard(cardName) {
    let title = "";
    let content = "";
    
    if (cardName === 'achievements') {
        title = "School Achievements";
        content = "Apex Horizon Academy stands proud with a legacy of gold trophies, scientific accolades, and top-tier academic scores. Over 98% of our seniors gain admission into prestigious global universities.";
    } else if (cardName === 'facilities') {
        title = "Campus Facilities";
        content = "Our campus offers state-of-the-art physics, chemistry, and biology labs, smart multimedia boards in all classes, double indoor basketball courts, a synthetic athletics track, and a fully stocked digital library.";
    } else if (cardName === 'preferences') {
        title = "Academic Preferences";
        content = "Through customized curriculums, students can select their elective pathways (STEM, Arts, Languages, Coding) and sign up for 25+ distinct extracurricular clubs to fit their personal developmental preferences.";
    }

    showSuccessModal(title, content);
}
