# configuration

Versioned content read by the Python services at release time.

| Path | Reader |
|------|--------|
| `questionnaire/` | case-service |
| `rules/branching`, `rules/validation` | case-service |
| `rules/form-selection` | document-service |
| `forms/` | document-service |
| `translations/` | case-service (question text) and notification-service (template locale) |
| `releases/` | pin of config versions stored on each generated package |

The Next.js app does not import these files to decide branching or which court form applies. It asks case-service and document-service.
