"""Async worker for verified WooCommerce webhook events."""

from app.runtime import idle


def main() -> None:
    idle("entitlement-service worker")


if __name__ == "__main__":
    main()
