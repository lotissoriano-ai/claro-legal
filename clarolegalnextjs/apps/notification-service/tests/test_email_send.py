import os
import unittest

os.environ["EMAIL_ENABLED"] = "0"
os.environ["APP_PUBLIC_URL"] = "http://localhost:3000"

from app.email.send import send_template_email  # noqa: E402


class EmailSend(unittest.TestCase):
    def test_reminder_template_logged(self) -> None:
        result = send_template_email(
            template_id="questionnaire_reminder_incomplete",
            to_email="user@example.com",
            locale="en",
            merge={
                "client_name": "Alex",
                "matter_label": "Uncontested divorce",
                "action_url_path": "/en/matters/00000000-0000-0000-0000-000000000001/questionnaire",
            },
            idempotency_key="test:reminder:1",
        )
        self.assertEqual(result["status"], "logged")
        self.assertIn("questionnaire", result["template_id"])