from django.test import TestCase, Client
from django.urls import reverse
from .models import LeaveRequest, AttendanceRecord
import json

class LeaveRequestTestCase(TestCase):
    def setUp(self):
        self.client = Client()
        self.url = reverse('erp:submit_leave')

    def test_submit_leave_short_reason(self):
        # 99 characters
        reason = "A" * 99
        payload = {
            "leave_type": "Medical Sick Leave",
            "start_date": "2026-06-25",
            "end_date": "2026-06-26",
            "reason": reason
        }
        response = self.client.post(
            self.url,
            data=json.dumps(payload),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 400)
        data = response.json()
        self.assertEqual(data["status"], "error")
        self.assertIn("Detailed reason must be at least 100 letters", data["message"])

    def test_submit_leave_valid(self):
        # 100 characters
        reason = "A" * 100
        payload = {
            "leave_type": "Medical Sick Leave",
            "start_date": "2026-06-25",
            "end_date": "2026-06-26",
            "reason": reason
        }
        response = self.client.post(
            self.url,
            data=json.dumps(payload),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "success")
        
        # Verify LeaveRequest created
        leave_reqs = LeaveRequest.objects.filter(reason=reason)
        self.assertEqual(leave_reqs.count(), 1)
        leave = leave_reqs.first()
        self.assertEqual(leave.leave_type, "Medical Sick Leave")
        
        # Verify AttendanceRecord created
        attendance = AttendanceRecord.objects.get(date="2026-06-25")
        self.assertEqual(attendance.calculus_status, "On Leave")
        self.assertEqual(attendance.physics_status, "On Leave")
        self.assertEqual(attendance.history_status, "On Leave")
        self.assertEqual(attendance.overall_status, "Absent (Approved Leave)")

class AIChatTestCase(TestCase):
    def setUp(self):
        self.client = Client()
        self.url = reverse('erp:post_chat')

    def test_ai_chat_in_scope_navigation(self):
        payload = {"message": "How do I pay fees?"}
        response = self.client.post(
            self.url,
            data=json.dumps(payload),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "success")
        self.assertEqual(data["teacher_reply"]["sender"], "Portal AI Assistant")
        self.assertEqual(data["navigate_to"], "fees")

    def test_ai_chat_out_of_scope(self):
        payload = {"message": "What is the capital of France?"}
        response = self.client.post(
            self.url,
            data=json.dumps(payload),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "success")
        self.assertEqual(data["teacher_reply"]["sender"], "Portal AI Assistant")
        self.assertIn("outside the scope", data["teacher_reply"]["message"])
        self.assertIn("Paris", data["teacher_reply"]["message"])
        self.assertIsNone(data["navigate_to"])

    def test_ai_chat_staff_query(self):
        payload = {"message": "Who is the chemistry teacher?"}
        response = self.client.post(
            self.url,
            data=json.dumps(payload),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "success")
        self.assertIn("Radha Krishnan", data["teacher_reply"]["message"])
        self.assertEqual(data["navigate_to"], "attendance")

    def test_clear_chat(self):
        from .models import ChatMessage
        ChatMessage.objects.create(sender="Parent / Student", message="Hello test")
        self.assertEqual(ChatMessage.objects.count(), 1)
        
        clear_url = reverse('erp:clear_chat')
        response = self.client.post(clear_url)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "success")
        self.assertEqual(ChatMessage.objects.count(), 0)

    def test_ai_chat_conversational(self):
        payload = {"message": "Hello there! How are you doing?"}
        response = self.client.post(
            self.url,
            data=json.dumps(payload),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "success")
        self.assertNotIn("Gemini", data["teacher_reply"]["message"])
        self.assertIn("outside the scope", data["teacher_reply"]["message"])
        self.assertIsNone(data["navigate_to"])

    def test_ai_chat_fees_by_roll_id_cleared(self):
        from .models import Student
        Student.objects.create(
            roll_id="10402",
            name="A. Pierce",
            grade_section="Grade 10-A",
            parent_name="Margaret Pierce",
            contact_phone="+91 98765 43210"
        )
        payload = {"message": "what is the fee status of 10402?"}
        response = self.client.post(
            self.url,
            data=json.dumps(payload),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "success")
        self.assertIn("cleared", data["teacher_reply"]["message"].lower())
        self.assertIn("A. Pierce", data["teacher_reply"]["message"])
        self.assertEqual(data["navigate_to"], "fees")



