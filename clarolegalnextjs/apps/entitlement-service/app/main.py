"""HTTP entrypoint for entitlement-service.

WooCommerce webhooks, order verification, entitlements, refunds,
PropelAuth Admin API user creation, and launch tokens are served from this process.
"""

from __future__ import annotations

from app.runtime import serve


def main() -> None:
    """Start the API. Domain routes are not wired yet."""
    serve("entitlement-service")


if __name__ == "__main__":
    main()
