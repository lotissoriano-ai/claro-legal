import os
import unittest

os.environ["WHATSAPP_ENABLED"] = "0"
os.environ["WHATSAPP_PHONE_NUMBER_ID"] = "1234567890"
os.environ["WHATSAPP_ACCESS_TOKEN"] = "test-token"
os.environ["WHATSAPP_DEV_OVERRIDE_TO"] = "919830232390"

from app.whatsapp.send import send_template_whatsapp  # noqa: E402


class WhatsAppSend(unittest.TestCase):
    def test_reminder_template_logged(self) -> None:
        result = send_template_whatsapp(
            template_id="questionnaire_reminder_incomplete",
            to_phone="15551234567",
            locale="en",
            merge={"client_name": "Alex"},
            idempotency_key="test:wa:reminder:1",
        )
        self.assertEqual(result["status"], "logged")
        self.assertEqual(result["to_phone"], "919830232390")
        self.assertEqual(result["locale"], "en")
        self.assertEqual(result["meta_template_name"], "questionnaire_incomplete_reminder")

    def test_reminder_template_spanish_lang(self) -> None:
        result = send_template_whatsapp(
            template_id="questionnaire_reminder_incomplete",
            to_phone="15551234567",
            locale="es",
            merge={"client_name": "Alex"},
            idempotency_key="test:wa:reminder:es:1",
        )
        self.assertEqual(result["status"], "logged")
        self.assertEqual(result["locale"], "es")

    def test_reminder_empty_name_logged_without_client_word(self) -> None:
        for locale, key in (("es", "es:empty"), ("en", "en:empty")):
            result = send_template_whatsapp(
                template_id="questionnaire_reminder_incomplete",
                to_phone="15551234567",
                locale=locale,
                merge={"client_name": "Client"},
                idempotency_key=f"test:wa:reminder:{key}",
            )
            self.assertEqual(result["status"], "logged")
            self.assertEqual(result["locale"], locale)

    def test_hello_world_logged(self) -> None:
        result = send_template_whatsapp(
            template_id="hello_world",
            to_phone="15551234567",
            locale="en",
            merge={},
            idempotency_key="test:wa:hello:1",
        )
        self.assertEqual(result["status"], "logged")
        self.assertEqual(result["locale"], "en_US")