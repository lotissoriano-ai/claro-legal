import unittest

from app.whatsapp.greeting import (
    resolve_opt_in_greeting,
    resolve_questionnaire_greeting,
    sanitize_greeting_name,
)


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

    def test_opt_in_name_only_when_present(self) -> None:
        has_name, param = resolve_opt_in_greeting("Sandip")
        self.assertTrue(has_name)
        self.assertEqual(param, "Sandip")
        has_name2, param2 = resolve_opt_in_greeting("")
        self.assertFalse(has_name2)
        self.assertEqual(param2, " ")
        has_name3, param3 = resolve_opt_in_greeting("sandip@example.com")
        self.assertFalse(has_name3)
        self.assertEqual(param3, " ")


if __name__ == "__main__":
    unittest.main()