import os
import unittest

from app.email.config import EmailConfig
from app.email.render import render_template_html


class EmailRenderGreeting(unittest.TestCase):
    def test_no_client_placeholder_in_greeting(self) -> None:
        here = os.path.dirname(os.path.abspath(__file__))
        template_dir = os.path.normpath(os.path.join(here, "..", "app", "templates", "emails"))
        config = EmailConfig(
            enabled=False,
            region="us-east-1",
            from_address="noreply@test",
            reply_to=None,
            configuration_set=None,
            app_public_url="http://localhost:3000",
            support_url="http://localhost/support",
            privacy_url="http://localhost/privacy",
            logo_url=None,
            template_dir=template_dir,
        )
        html = render_template_html(
            config=config,
            template_path=os.path.join(template_dir, "questionnaire-reminder-incomplete.html"),
            merge={"client_name": "Client", "matter_label": "Matter", "action_url_path": "/en"},
            locale="en",
        )
        self.assertNotIn("Hello, Client", html)
        self.assertIn("Hello, </p>", html)


if __name__ == "__main__":
    unittest.main()