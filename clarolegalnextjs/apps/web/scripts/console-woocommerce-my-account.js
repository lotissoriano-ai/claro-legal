/**
 * Paste into DevTools → Console while logged in on WooCommerce "My account".
 * Example: https://fancy-runaway-koala.wpcomstaging.com/my-account/
 *
 * Claro webhooks grant access by billing / account email — not PropelAuth user_id.
 * Do not call /api/auth/userinfo on the WordPress origin (that route is Claro-only).
 */
(async () => {
  const origin = window.location.origin;
  const path = window.location.pathname;

  if (!/\/my-account/i.test(path)) {
    console.warn(
      "Open My account first, then run again:",
      `${origin}/my-account/`,
    );
  }

  const readValue = (selector) =>
    document.querySelector(selector)?.value?.trim() || null;

  let claroSyncEmail =
    readValue("input#account_email") ||
    readValue('input[name="account_email"]') ||
    readValue("input#billing_email") ||
    readValue('input[name="billing_email"]') ||
    null;

  if (!claroSyncEmail) {
    for (const el of document.querySelectorAll(
      '.woocommerce-MyAccount-content input[type="email"], .woocommerce-account input[type="email"]',
    )) {
      const v = el.value?.trim();
      if (v && v.includes("@")) {
        claroSyncEmail = v;
        break;
      }
    }
  }

  const nonce =
    window.wpApiSettings?.nonce ||
    document.querySelector('meta[name="wp-api-nonce"]')?.content ||
    null;

  let wordpressUserId = null;
  let displayName = null;
  let restEmail = null;

  if (nonce) {
    try {
      const res = await fetch(
        `${origin}/wp-json/wp/v2/users/me?context=edit`,
        {
          method: "GET",
          credentials: "include",
          headers: { Accept: "application/json", "X-WP-Nonce": nonce },
        },
      );
      if (res.ok) {
        const me = await res.json();
        wordpressUserId = me.id ?? null;
        displayName = me.name ?? null;
        restEmail = me.email ?? null;
      } else if (res.status === 401 || res.status === 403) {
        console.warn(
          "WP REST /users/me blocked on this host — email from form fields only.",
        );
      }
    } catch {
      console.warn("WP REST /users/me failed — email from form fields only.");
    }
  }

  if (!claroSyncEmail && restEmail) {
    claroSyncEmail = restEmail;
  }

  console.log("── Woo → Claro (WordPress shop only) ──");
  console.log("site:", origin);
  console.log("claro_sync_email:", claroSyncEmail);
  console.log("wordpress_user_id:", wordpressUserId);
  console.log("display_name:", displayName);

  if (!claroSyncEmail) {
    console.warn(
      "No email on this tab. Click Account details or Addresses, then run again.",
    );
    const snippet = document
      .querySelector(".woocommerce-MyAccount-content")
      ?.innerText?.slice(0, 280);
    if (snippet) console.log("My account text:", snippet);
  } else {
    console.info(
      "Use claro_sync_email to match Woo orders with Claro. PropelAuth user_id comes from the Claro app after sign-in.",
    );
  }

  const loggedInUi =
    Boolean(document.querySelector(".woocommerce-MyAccount-navigation")) &&
  !Boolean(document.querySelector(".woocommerce-form-login"));

  const provider = window.claroProvider ?? null;
  const propelLoggedInAt = (() => {
    try {
      return localStorage.getItem("__PROPEL_AUTH_LOGGED_IN_AT");
    } catch {
      return null;
    }
  })();
  const propelLoggedOutAt = (() => {
    try {
      return localStorage.getItem("__PROPEL_AUTH_LOGGED_OUT_AT");
    } catch {
      return null;
    }
  })();

  console.log("── PropelAuth / claro-legal-sso (browser only) ──");
  console.log("woocommerce_logged_in_ui:", loggedInUi);
  console.log("claroProvider:", provider);
  console.log("__PROPEL_AUTH_LOGGED_IN_AT:", propelLoggedInAt);
  console.log("__PROPEL_AUTH_LOGGED_OUT_AT:", propelLoggedOutAt);
  console.info(
    "PropelAuth user_id is not on WordPress. After Claro sign-in, run console-propelauth-user-id.js on localhost:3000.",
  );

  console.table({
    claro_sync_email: claroSyncEmail,
    wordpress_user_id: wordpressUserId,
    display_name: displayName,
    woocommerce_logged_in_ui: loggedInUi,
    propel_auth_url: provider?.authUrl ?? null,
  });

  return {
    ok: Boolean(claroSyncEmail) || loggedInUi,
    site: origin,
    claro_sync_email: claroSyncEmail,
    wordpress_user_id: wordpressUserId,
    display_name: displayName,
    woocommerce_logged_in_ui: loggedInUi,
    claroProvider: provider,
    propelLoggedInAt,
    propelLoggedOutAt,
  };
})();