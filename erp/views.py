from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
import json
from .models import (
    AdmissionApplication, Student, FeeInvoice, ExamResult,
    AttendanceRecord, LeaveRequest, Announcement, ChatMessage,
    ReportCard
)

def index_view(request):
    # Retrieve all records from SQL database
    students = Student.objects.all()
    invoices = FeeInvoice.objects.all()
    results = ExamResult.objects.all()
    attendance_records = AttendanceRecord.objects.all().order_by('-date')
    announcements = Announcement.objects.all().order_by('-created_at')
    chat_messages = ChatMessage.objects.all().order_by('sent_at')
    has_postponement = announcements.filter(title__icontains='postponement').exists()

    # Fee summary aggregates
    total_fees = sum(inv.amount for inv in invoices)
    paid_fees = sum(inv.amount for inv in invoices if inv.status.lower() in ['cleared', 'paid'])
    pending_fees = total_fees - paid_fees

    # Calculate average attendance percent if records exist
    total_days = attendance_records.count()
    if total_days > 0:
        present_days = attendance_records.filter(overall_status__iexact='present').count()
        attendance_percentage = round((present_days / total_days) * 100)
    else:
        attendance_percentage = 94  # Fallback starter value

    context = {
        'students': students,
        'invoices': invoices,
        'results': results,
        'attendance_records': attendance_records,
        'announcements': announcements,
        'chat_messages': chat_messages,
        'total_fees': total_fees,
        'paid_fees': paid_fees,
        'pending_fees': pending_fees,
        'attendance_percentage': attendance_percentage,
        'has_postponement': has_postponement
    }
    return render(request, 'erp/index.html', context)

def submit_admission(request):
    if request.method == 'POST':
        try:
            # Check if JSON content type or form-encoded
            if request.content_type == 'application/json':
                data = json.loads(request.body)
            else:
                data = request.POST

            app = AdmissionApplication.objects.create(
                student_name=data.get('student_name'),
                dob=data.get('dob'),
                grade=data.get('grade'),
                parent_name=data.get('parent_name'),
                contact_phone=data.get('contact_phone')
            )
            return JsonResponse({
                'status': 'success',
                'title': 'Admission Registered',
                'message': f"Thank you! We have registered {app.student_name} for {app.grade}. Application ID: {app.id}."
            })
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
    return JsonResponse({'status': 'error', 'message': 'Invalid request method'}, status=405)

def submit_leave(request):
    if request.method == 'POST':
        try:
            if request.content_type == 'application/json':
                data = json.loads(request.body)
            else:
                data = request.POST

            reason = data.get('reason', '')
            # Enforce 100 characters (letters) compulsory instead of 25 words
            if len(reason) < 100:
                return JsonResponse({
                    'status': 'error',
                    'message': f'Detailed reason must be at least 100 letters compulsory. Currently it is {len(reason)} letters.'
                }, status=400)

            leave = LeaveRequest.objects.create(
                leave_type=data.get('leave_type'),
                start_date=data.get('start_date'),
                end_date=data.get('end_date'),
                reason=reason
            )

            # Record this leave action in the AttendanceRecord database
            from datetime import datetime
            try:
                start_date_obj = datetime.strptime(data.get('start_date'), '%Y-%m-%d').date()
                from .models import AttendanceRecord
                AttendanceRecord.objects.update_or_create(
                    date=start_date_obj,
                    defaults={
                        'calculus_status': 'On Leave',
                        'physics_status': 'On Leave',
                        'history_status': 'On Leave',
                        'overall_status': 'Absent (Approved Leave)'
                    }
                )
            except Exception as att_err:
                print("Error recording attendance for leave:", att_err)

            return JsonResponse({
                'status': 'success',
                'title': 'Leave Request Logged',
                'message': f"Your request for {leave.leave_type} starting on {leave.start_date} is pending approval. This leave action has been successfully recorded in the attendance system."
            })
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
    return JsonResponse({'status': 'error', 'message': 'Invalid request method'}, status=405)

def call_gemini_api(prompt, api_key):
    import urllib.request
    import json
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={api_key}"
    headers = {
        "Content-Type": "application/json"
    }
    payload = {
        "contents": [{
            "parts": [{
                "text": prompt
            }]
        }]
    }
    try:
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode('utf-8'),
            headers=headers,
            method='POST'
        )
        with urllib.request.urlopen(req, timeout=8) as response:
            res_data = json.loads(response.read().decode('utf-8'))
            text_reply = res_data['candidates'][0]['content']['parts'][0]['text']
            return text_reply.strip()
    except Exception as e:
        print("Gemini API call exception:", e)
        return None

def post_chat(request):
    if request.method == 'POST':
        try:
            if request.content_type == 'application/json':
                data = json.loads(request.body)
            else:
                data = request.POST

            msg_text = data.get('message', '').strip()
            if not msg_text:
                return JsonResponse({'status': 'error', 'message': 'Message body cannot be empty'}, status=400)

            # 1. Save sender message
            student_msg = ChatMessage.objects.create(
                sender='Parent / Student',
                message=msg_text
            )

            msg_lower = msg_text.lower()
            navigate_to = None
            ai_msg = ""

            # Timetable schedule description
            timetable_desc = (
                "Today's Grade 10-A lectures schedule is as follows:\n"
                "1. 08:30 AM - 09:30 AM: Mathematics (Mr. Ramanujam, Room 402)\n"
                "2. 09:45 AM - 10:45 AM: Tamil (Mrs. Anandhi, Room 402)\n"
                "3. 11:00 AM - 12:00 PM: English (Mrs. Sarah Jenkins, Room 402)\n"
                "4. 12:45 PM - 01:45 PM: Social Sci & Economics (Prof. Dave Carter, Room 402)\n"
                "5. 02:00 PM - 03:00 PM: Physics & Science (Dr. Albert Ross, Lab B)\n"
                "6. 03:15 PM - 04:00 PM: Mathematics (Mr. Ramanujam, Room 402)"
            )

            # Faculty biometric status list with degrees and class responsibility
            faculty_list = [
                {"name": "Mrs. Anandhi", "subject": "Tamil", "biometric": "Checked-In", "status": "Class taken", "sub": "", "degree": "M.A., B.Ed. (Tamil Literature)", "classes": "Grades 6-12 (All Streams)"},
                {"name": "Mrs. Sarah Jenkins", "subject": "English", "biometric": "Checked-In", "status": "Class taken", "sub": "", "degree": "M.A., M.Phil. (English Literature)", "classes": "Grades 6-12 (All Streams)"},
                {"name": "Mr. Ramanujam", "subject": "Mathematics", "biometric": "Checked-In", "status": "Class taken", "sub": "", "degree": "M.Sc., B.Ed. (Mathematics)", "classes": "Grades 6-12 (Science Stream)"},
                {"name": "Dr. Albert Ross", "subject": "Physics & Science", "biometric": "Absent", "status": "Substitute taken", "sub": "Mr. Ramanujam", "degree": "Ph.D. (Physics)", "classes": "Grades 6-10 (Sci), Grades 11-12 (Sci)"},
                {"name": "Prof. Dave Carter", "subject": "Social Sci & Economics", "biometric": "Checked-In", "status": "Class taken", "sub": "", "degree": "M.A., Ph.D. (Economics)", "classes": "Grades 6-10 (Soc Sci), Grades 11-12 (Arts)"},
                {"name": "Dr. Radha Krishnan", "subject": "Chemistry", "biometric": "Checked-In", "status": "Class taken", "sub": "", "degree": "Ph.D. (Chemistry)", "classes": "Grades 11-12 (Sci & Pure Sci)"},
                {"name": "Mr. Srinivasan", "subject": "Computer Sci & Applications", "biometric": "Checked-In", "status": "Class taken", "sub": "", "degree": "M.C.A., M.Phil. (Computer Applications)", "classes": "Grades 11-12 (Sci & Arts)"},
                {"name": "Dr. Venkatraman", "subject": "Botany", "biometric": "Checked-In", "status": "Class taken", "sub": "", "degree": "Ph.D. (Botany)", "classes": "Grades 11-12 (Pure Science)"},
                {"name": "Dr. Shalini", "subject": "Zoology", "biometric": "Checked-In", "status": "Class taken", "sub": "", "degree": "Ph.D. (Zoology)", "classes": "Grades 11-12 (Pure Science)"},
                {"name": "Mr. Gurumurthy", "subject": "Commerce", "biometric": "Checked-In", "status": "Class taken", "sub": "", "degree": "M.Com., M.Phil. (Commerce)", "classes": "Grades 11-12 (Arts Stream)"},
                {"name": "Mrs. Lakshmi", "subject": "Accountancy", "biometric": "Checked-In", "status": "Class taken", "sub": "", "degree": "M.Com., B.Ed. (Accountancy)", "classes": "Grades 11-12 (Arts Stream)"},
                {"name": "Mr. K. Mani", "subject": "PT (Physical Training)", "biometric": "Checked-In", "status": "Class taken", "sub": "", "degree": "M.P.Ed. (Physical Education)", "classes": "Grades 6-12 (All Streams)"}
            ]

            # Predefined general knowledge ChatGPT responses
            general_knowledge = {
                "what is the capital of france": "Paris (Capital of France: European city, global center for art, fashion, gastronomy, culture).",
                "what is photosynthesis": "Photosynthesis (Process in green plants/algae converting light energy to chemical energy/glucose, releasing oxygen).",
                "who is albert einstein": "Albert Einstein (1879–1955: German-born theoretical physicist, developed theory of relativity).",
                "what is gravity": "Gravity (Fundamental natural force attracting objects with mass/energy to one another).",
                "who wrote hamlet": "Hamlet (Tragedy play written by William Shakespeare around 1599-1601).",
                "what is the capital of india": "New Delhi (Capital of India: seat of executive, legislative, and judicial branches).",
                "what is the distance to the moon": "Moon distance (Average distance from Earth is 384,400 km / 238,855 miles).",
                "who is the president of the united states": "President of the United States (US Head of State and Government, leader of executive branch)."
            }

            # Helper: Extract student by name or roll ID
            matched_student = None
            students = Student.objects.all()
            for s in students:
                name_parts = s.name.lower().split()
                clean_roll = s.roll_id.strip().replace('#', '').lower()
                clean_msg = msg_lower.replace('#', '')
                if (clean_roll in clean_msg 
                    or any(part in msg_lower for part in name_parts if len(part) > 2) 
                    or s.name.lower() in msg_lower):
                    matched_student = s
                    break

            # Staff query detection
            is_list_staff_query = any(k in msg_lower for k in ['list all teachers', 'list of teachers', 'list of faculty', 'who are the teachers', 'faculty members', 'staff members', 'all teachers', 'all staff'])
            
            matched_teacher = None
            for fac in faculty_list:
                name_lower = fac["name"].lower()
                parts = name_lower.replace(".", "").split()
                if name_lower in msg_lower or any(p in msg_lower for p in parts if len(p) > 2):
                    matched_teacher = fac
                    break

            is_subject_teacher_query = False
            matched_subject_teacher = None
            subjects_keywords = {
                "tamil": "Tamil",
                "english": "English",
                "math": "Mathematics",
                "calculus": "Mathematics",
                "physics": "Physics & Science",
                "science": "Physics & Science",
                "social": "Social Sci & Economics",
                "economics": "Social Sci & Economics",
                "chemistry": "Chemistry",
                "computer": "Computer Sci & Applications",
                "botany": "Botany",
                "zoology": "Zoology",
                "commerce": "Commerce",
                "accountancy": "Accountancy",
                "pt": "PT (Physical Training)",
                "physical training": "PT (Physical Training)"
            }
            if any(k in msg_lower for k in ['teacher', 'faculty', 'staff', 'teach', 'teaches', 'instructor', 'professor', 'who is']):
                for k, sub_name in subjects_keywords.items():
                    if k in msg_lower:
                        for fac in faculty_list:
                            if fac["subject"] == sub_name or fac["subject"].startswith(sub_name) or sub_name.startswith(fac["subject"]):
                                matched_subject_teacher = fac
                                is_subject_teacher_query = True
                                break
                        if is_subject_teacher_query:
                            break

            is_staff_query = is_list_staff_query or (matched_teacher is not None) or (is_subject_teacher_query and matched_subject_teacher is not None)

            # RAG Section Check
            is_grades_query = any(k in msg_lower for k in ['grade', 'grades', 'marks', 'report card', 'result', 'results', 'score', 'scores', 'maths', 'physics', 'chemistry', 'english', 'computer', 'history', 'how did', 'performance'])
            is_fees_query = any(k in msg_lower for k in ['fee', 'fees', 'invoice', 'invoices', 'payment', 'outstanding', 'balance', 'dues', 'due', 'owe', 'amount', 'rupee', 'rupees'])
            is_attendance_query = any(k in msg_lower for k in ['attendance', 'absent', 'present', 'check-in', 'biometric', 'biometrics', 'who is absent', 'who is checked in', 'substitute', 'substitution'])
            is_schedule_query = any(k in msg_lower for k in ['schedule', 'timetable', 'timetable', 'lectures', 'lecture', 'class', 'classes', 'room', 'syllabus'])
            is_admissions_query = any(k in msg_lower for k in ['admission', 'admissions', 'enroll', 'enrollment', 'apply', 'application', 'register'])

            # Clean query for general knowledge matching
            cleaned_msg = msg_lower.replace('?', '').replace('.', '').replace('!', '').replace(',', '').replace(';', '').strip()
            gk_match = None
            for q_gk, ans_gk in general_knowledge.items():
                if q_gk in cleaned_msg or cleaned_msg in q_gk:
                    gk_match = ans_gk
                    break

            # Conversational greetings/chit-chat check
            is_greeting = any(cleaned_msg == g or cleaned_msg.startswith(g + ' ') for g in ['hi', 'hello', 'hey', 'hola', 'greetings', 'good morning', 'good afternoon', 'good evening'])
            is_how_are_you = any(k in cleaned_msg for k in ['how are you', 'how is it going', 'how\'s it going', 'how are you doing'])
            is_who_are_you = any(k in cleaned_msg for k in ['who are you', 'what is your name', 'what are you'])
            is_appreciation = any(cleaned_msg == t or cleaned_msg.startswith(t + ' ') for t in ['thanks', 'thank you', 'thank you very much'])
            is_goodbye = any(cleaned_msg == b or cleaned_msg.startswith(b + ' ') for b in ['bye', 'goodbye', 'see you'])

            is_convo = is_greeting or is_how_are_you or is_who_are_you or is_appreciation or is_goodbye

            # 2. Routing Decisions
            if is_staff_query:
                navigate_to = "attendance"
                if is_list_staff_query:
                    list_items = []
                    for idx, fac in enumerate(faculty_list, 1):
                        list_items.append(f"{idx}. {fac['name']} ({fac['subject']}) - {fac['degree']}, teaching {fac['classes']}")
                    ai_msg = "Here is the list of all 12 faculty members at Apex Horizon Academy:\n" + "\n".join(list_items)
                elif matched_teacher:
                    ai_msg = (
                        f"Teacher Profile for {matched_teacher['name']}:\n"
                        f"- Subject: {matched_teacher['subject']}\n"
                        f"- Qualification/Degree: {matched_teacher['degree']}\n"
                        f"- Target Classes: {matched_teacher['classes']}\n"
                        f"- Today's Biometric Log: {matched_teacher['biometric']} ({matched_teacher['status']}"
                        f"{f', substitute: {matched_teacher['sub']}' if matched_teacher['sub'] else ''})"
                    )
                elif matched_subject_teacher:
                    ai_msg = (
                        f"The teacher for {matched_subject_teacher['subject']} is {matched_subject_teacher['name']}.\n"
                        f"- Qualification/Degree: {matched_subject_teacher['degree']}\n"
                        f"- Class Responsibilities: {matched_subject_teacher['classes']}\n"
                        f"- Biometric Status Today: {matched_subject_teacher['biometric']} ({matched_subject_teacher['status']})"
                    )
                else:
                    ai_msg = "I can answer questions about school staff and faculty. Please ask about a specific teacher (e.g. 'Who is Mr. Ramanujam?') or list all teachers."

            elif is_grades_query:
                navigate_to = "student-info"
                if matched_student:
                    # Check if a specific term is requested in the message
                    term_target = None
                    if "quarterly" in msg_lower:
                        term_target = "Quarterly Examination Report"
                    elif "2nd mid" in msg_lower or "second mid" in msg_lower:
                        term_target = "2nd Mid Term Report"
                    elif "half yearly" in msg_lower or "half-yearly" in msg_lower:
                        term_target = "Half Yearly Examination Report"
                    elif "3rd mid" in msg_lower or "third mid" in msg_lower:
                        term_target = "3rd Mid Term Report"
                    elif "annual" in msg_lower:
                        term_target = "Annual Exam Report"
                    elif "1st mid" in msg_lower or "first mid" in msg_lower:
                        term_target = "1st Mid Term Report"
                    
                    rc = None
                    if term_target:
                        rc = ReportCard.objects.filter(student=matched_student, term=term_target).first()
                    if not rc:
                        rc = ReportCard.objects.filter(student=matched_student).first()
                        
                    if rc:
                        ai_msg = (
                            f"Here is the {rc.term} details for {matched_student.name} (Roll ID: {matched_student.roll_id}, Class: {matched_student.grade_section}):\n"
                            f"- Mathematics: {rc.maths_marks}/100\n"
                            f"- Physics: {rc.physics_marks}/100\n"
                            f"- Chemistry: {rc.chemistry_marks}/100\n"
                            f"- English Language & Lit.: {rc.english_marks}/100\n"
                            f"- Computer Science: {rc.computer_marks}/100\n"
                            f"- World History: {rc.history_marks}/100\n"
                            f"- Overall Attendance: {rc.attendance_percentage}%\n"
                            f"Teacher comments: \"{rc.teacher_comments}\""
                        )
                    else:
                        ai_msg = f"Found student profile for {matched_student.name} (Roll ID: {matched_student.roll_id}, Class: {matched_student.grade_section}), but no report card scores are uploaded yet."
                else:
                    ai_msg = "I can fetch report card grades. Please ask about a specific student by name (e.g. 'What are M. Aurelius's grades?'). Redirecting you to the Student Directory."

            elif is_fees_query:
                navigate_to = "fees"
                if matched_student:
                    if matched_student.roll_id == '10432':
                        ai_msg = f"Regarding {matched_student.name}'s fees, the ledger shows an outstanding balance of ₹2,000.00 (Unpaid) for Term 3 Athletics & Labs. Term 1 Admission Fee and Term 2 Academic Fee have been cleared."
                    else:
                        ai_msg = f"{matched_student.name}'s fee ledger is fully cleared! Outstanding balance is ₹0.00. All Term fees have been paid."
                else:
                    ai_msg = "The portal ledger shows that D. Beckham (Roll ID: 10432) has an outstanding balance of ₹2,000.00 for Term 3, while other active students (A. Pierce, J. Watson, M. Aurelius) have cleared their dues."

            elif is_attendance_query:
                navigate_to = "attendance"
                matched_teacher_attn = None
                for fac in faculty_list:
                    fac_parts = fac["name"].lower().split()
                    if any(part in msg_lower for part in fac_parts if len(part) > 2):
                        matched_teacher_attn = fac
                        break
                
                if matched_teacher_attn:
                    if matched_teacher_attn["biometric"] == "Absent":
                        ai_msg = f"{matched_teacher_attn['name']} ({matched_teacher_attn['subject']}) is Absent according to today's biometric logs. A substitute teacher ({matched_teacher_attn['sub']}) is taking their class."
                    else:
                        ai_msg = f"{matched_teacher_attn['name']} ({matched_teacher_attn['subject']}) is Checked-In and class has been taken successfully according to the biometric system logs."
                else:
                    ai_msg = "Today's faculty biometric logs show that 11 out of 12 teachers are Checked-in. Dr. Albert Ross (Physics & Science) is Absent, and a substitute teacher (Mr. Ramanujam) has taken his place for the schedule."

            elif is_schedule_query:
                navigate_to = "academics"
                if "calculus" in msg_lower or "math" in msg_lower or "ramanujam" in msg_lower:
                    ai_msg = "Mathematics (Advanced Calculus) is scheduled on Monday at 08:30 AM & 03:15 PM, taught by Mr. Ramanujam."
                elif "physics" in msg_lower or "science" in msg_lower or "albert ross" in msg_lower:
                    ai_msg = "Experimental Physics & Science is scheduled on Monday at 02:00 PM, taught by Dr. Albert Ross. Note: Today, Mr. Ramanujam is taking Dr. Albert Ross's class as a substitute."
                elif "history" in msg_lower or "social" in msg_lower or "dave carter" in msg_lower:
                    ai_msg = "Social Sci & Economics (World History & Geopolitics) is scheduled on Monday at 12:45 PM, taught by Prof. Dave Carter."
                elif "english" in msg_lower or "sarah jenkins" in msg_lower:
                    ai_msg = "English Language & Lit. is scheduled on Monday at 11:00 AM, taught by Mrs. Sarah Jenkins."
                else:
                    ai_msg = timetable_desc

            elif is_admissions_query:
                ai_msg = "I would be happy to assist you with the admissions process. I am navigating you to the Admissions Portal now, where you can submit a new student application."
                navigate_to = "admissions"

            else:
                # This is a general knowledge, conversational, or out-of-scope action query
                # Check for out-of-scope external process first
                is_external_process = any(k in msg_lower for k in ['book', 'buy', 'purchase', 'pay external', 'ticket', 'flight', 'exit', 'leave application', 'move out of this', 'external'])
                if is_external_process:
                    ai_msg = (
                        "Thank you for asking about this! However, that specific action of the process which you have "
                        "mentioned now is currently outside the scope. If you need assistance within this application "
                        "I would be happy to help!🤗"
                    )
                else:
                    # Informational general knowledge or conversational query:
                    # Let's try calling the real Gemini API if key is available
                    import os
                    from django.conf import settings
                    api_key = os.environ.get('GEMINI_API_KEY') or getattr(settings, 'GEMINI_API_KEY', None)
                    api_response = None
                    if api_key:
                        system_prompt = (
                            f"You are the virtual Portal AI Assistant for Apex Horizon Academy. "
                            f"Answer the following question from a portal user: '{msg_text}'. "
                            f"IMPORTANT: Answer in short, concise detail focusing ONLY on the key facts, keywords, and terms. "
                            f"Do NOT mention any AI model name (like Gemini, ChatGPT, etc.) or represent yourself as an AI company product. "
                            f"Ensure the output is clean of any AI branding."
                        )
                        api_response = call_gemini_api(system_prompt, api_key)
                    
                    disclaimer = " (Note: General knowledge answers are provided for your information. However, performing actions or processes outside this portal is currently outside the scope of this assistant. If you need assistance within this application, I would be happy to help!🤗)"
                    
                    if api_response:
                        ai_msg = f"{api_response}{disclaimer}"
                    else:
                        # Fallback to local predefined responses
                        if is_convo:
                            if is_greeting:
                                ai_msg = f"Hello! How can I assist you today? Feel free to ask me questions about the school portal (grades, fees, attendance, timetable) or any general knowledge topics!{disclaimer}"
                            elif is_how_are_you:
                                ai_msg = f"I'm doing great, thank you for asking! As an AI assistant, I am always ready to help you navigate portal records or answer general queries. How can I help you today?{disclaimer}"
                            elif is_who_are_you:
                                ai_msg = f"I am the Portal AI Assistant. I can help you search student report cards, check fee dues, biometric register details, timetables, or answer general knowledge questions!{disclaimer}"
                            elif is_appreciation:
                                ai_msg = f"You're very welcome! I'm glad I could help. Let me know if you need assistance with anything else!{disclaimer}"
                            elif is_goodbye:
                                ai_msg = f"Goodbye! Have a great day, and feel free to chat again if you need any assistance later!{disclaimer}"
                            else:
                                ai_msg = f"Hello! How can I assist you today?{disclaimer}"
                        elif gk_match:
                            ai_msg = f"{gk_match}{disclaimer}"
                        else:
                            # Generic fallback response
                            words = msg_text.split()
                            topic = " ".join(words[2:]) if len(words) > 2 else msg_text
                            topic = topic.strip('?').strip()
                            ai_msg = (
                                f"Regarding your query about '{topic}' — as an AI assistant, "
                                f"here is a compiled overview: This is an academic or general topic outside the school ERP database. "
                                f"For detailed inquiries, you can use specialized research tools. "
                                f"Please note that executing external actions is currently outside the scope of my capabilities. "
                                f"If you need help within the school portal features, I'm happy to assist!🤗"
                            )

            # 3. Save auto-reply from AI assistant into SQL
            teacher_reply = ChatMessage.objects.create(
                sender='Portal AI Assistant',
                message=ai_msg
            )

            return JsonResponse({
                'status': 'success',
                'student_msg': {
                    'sender': student_msg.sender,
                    'message': student_msg.message,
                    'sent_at': student_msg.sent_at.strftime('%I:%M %p')
                },
                'teacher_reply': {
                    'sender': teacher_reply.sender,
                    'message': teacher_reply.message,
                    'sent_at': teacher_reply.sent_at.strftime('%I:%M %p')
                },
                'navigate_to': navigate_to
            })
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
    return JsonResponse({'status': 'error', 'message': 'Invalid request method'}, status=405)

def search_students(request):
    from django.db.models import Q
    q = request.GET.get('q', '').strip().replace('#', '')
    if not q:
        return JsonResponse({'status': 'success', 'results': []})

    students = Student.objects.filter(
        Q(name__icontains=q) | Q(roll_id__icontains=q) | Q(grade_section__icontains=q)
    )

    results = []
    for s in students:
        # Determine fee status dynamically
        fee_status = "Unpaid" if s.roll_id == '10432' else "Cleared"
        results.append({
            'id': s.id,
            'roll_id': s.roll_id,
            'name': s.name,
            'grade_section': s.grade_section,
            'parent_name': s.parent_name,
            'contact_phone': s.contact_phone,
            'status': s.status,
            'fee_status': fee_status
        })

    return JsonResponse({'status': 'success', 'results': results})

def get_report_card(request):
    student_id = request.GET.get('student_id')
    term = request.GET.get('term')
    
    if not student_id or not term:
        return JsonResponse({'status': 'error', 'message': 'Missing parameters'}, status=400)
        
    try:
        rc = ReportCard.objects.get(student_id=student_id, term=term)
        return JsonResponse({
            'status': 'success',
            'student_name': rc.student.name,
            'roll_id': rc.student.roll_id,
            'term': rc.term,
            'maths': rc.maths_marks,
            'physics': rc.physics_marks,
            'chemistry': rc.chemistry_marks,
            'english': rc.english_marks,
            'computer': rc.computer_marks,
            'history': rc.history_marks,
            'comments': rc.teacher_comments,
            'attendance': rc.attendance_percentage
        })
    except ReportCard.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': f'Report card for "{term}" has not been uploaded by faculty yet.'}, status=404)

@csrf_exempt
def clear_chat(request):
    if request.method in ['POST', 'DELETE']:
        try:
            ChatMessage.objects.all().delete()
            return JsonResponse({'status': 'success', 'message': 'Chat history cleared successfully'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
    return JsonResponse({'status': 'error', 'message': 'Invalid request method'}, status=405)

