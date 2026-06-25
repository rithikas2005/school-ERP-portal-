from django.db import models

class AdmissionApplication(models.Model):
    student_name = models.CharField(max_length=200)
    dob = models.DateField()
    grade = models.CharField(max_length=50)
    parent_name = models.CharField(max_length=200)
    contact_phone = models.CharField(max_length=50)
    applied_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.student_name} - {self.grade}"

class Student(models.Model):
    roll_id = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=200)
    grade_section = models.CharField(max_length=50)
    parent_name = models.CharField(max_length=200)
    contact_phone = models.CharField(max_length=50)
    status = models.CharField(max_length=50, default='Active')

    def __str__(self):
        return f"{self.name} ({self.roll_id})"

class FeeInvoice(models.Model):
    title = models.CharField(max_length=200)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=50, default='Unpaid') # Cleared, Unpaid
    due_date = models.DateField()

    def __str__(self):
        return f"{self.title} - {self.amount} ({self.status})"

class ExamResult(models.Model):
    subject = models.CharField(max_length=100)
    max_marks = models.IntegerField(default=100)
    obtained_marks = models.IntegerField()
    grade = models.CharField(max_length=5)

    def __str__(self):
        return f"{self.subject}: {self.obtained_marks}/{self.max_marks} ({self.grade})"

class AttendanceRecord(models.Model):
    date = models.DateField()
    calculus_status = models.CharField(max_length=50, default='Present')
    physics_status = models.CharField(max_length=50, default='Present')
    history_status = models.CharField(max_length=50, default='Present')
    overall_status = models.CharField(max_length=50, default='Present') # Present, Absent

    def __str__(self):
        return f"{self.date}: {self.overall_status}"

class LeaveRequest(models.Model):
    leave_type = models.CharField(max_length=100)
    start_date = models.DateField()
    end_date = models.DateField()
    reason = models.TextField()
    status = models.CharField(max_length=50, default='Pending') # Pending, Approved, Rejected
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.leave_type} ({self.start_date} to {self.end_date})"

class Announcement(models.Model):
    category = models.CharField(max_length=50) # URGENT, CIRCULAR
    title = models.CharField(max_length=200)
    content = models.TextField()
    created_at = models.DateField()

    def __str__(self):
        return f"[{self.category}] {self.title}"

class ChatMessage(models.Model):
    sender = models.CharField(max_length=100)
    message = models.TextField()
    sent_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.sender}: {self.message[:20]}"

class ReportCard(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='report_cards')
    term = models.CharField(max_length=100)
    maths_marks = models.IntegerField(default=90)
    physics_marks = models.IntegerField(default=85)
    chemistry_marks = models.IntegerField(default=88)
    english_marks = models.IntegerField(default=92)
    computer_marks = models.IntegerField(default=95)
    history_marks = models.IntegerField(default=90)
    teacher_comments = models.TextField(default="Excellent performance throughout the term.")
    attendance_percentage = models.IntegerField(default=95)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.student.name} - {self.term}"
