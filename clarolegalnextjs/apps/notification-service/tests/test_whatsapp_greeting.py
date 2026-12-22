import unittest

from app.whatsapp.greeting import resolve_questionnaire_greeting, sanitize_greeting_name


class WhatsAppGreeting(unittest.TestCase):
    def test_rejects_client_placeholder(self) -> None:
        self.assertEqual(sanitize_greeting_name("Client"), "")
        self.assertEqual(sanitize_greeting_name("Cliente"), "")

    def test_empty_name_uses_space_param_not_client(self) -> None:
        has_name, param = resolve_questionnaire_greeting("Client")
        self.assertFalse(has_name)
        self.assertEqual(param, " ")
        self.assertNotEqual(param.lower(), "client")

    def test_real_name_leading_space_for_hola_var(self) -> None:
        has_name, param = resolve_questionnaire_greeting("Sandip Biswas")
        self.assertTrue(has_name)
        self.assertEqual(param, " Sandip Biswas")


if __name__ == "__main__":
    unittest.main()