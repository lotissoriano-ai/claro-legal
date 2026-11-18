"""SQS worker for PDF generation and e-sign webhook side effects."""

from app.runtime import idle


def main() -> None:
    idle("document-service worker")


if __name__ == "__main__":
    main()
