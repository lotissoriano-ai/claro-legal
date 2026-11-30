/**
 * WooCommerce My Account — paste once in DevTools Console (shop tab only).
 */
(async () => {
  const o = location.origin;
  if (/localhost|127\.0\.0\.1/.test(o)) {
    console.error("Run on Woo My Account, not Claro.");
    return;
  }

  const greet = document.querySelector(".woocommerce-MyAccount-content p")?.innerText?.trim() || "";
  const loggedOutLink = document.querySelector('a[href*="customer-logout"]');
  const loginForm = document.querySelector("form.woocommerce-form-login");
  const wooLoggedIn = Boolean(loggedOutLink) && !loginForm;

  let provider = window.claroProvider;
  if (!provider) {
    const m = document.documentElement.innerHTML.match(/window\.claroProvider\s*=\s*(\{[^<]+\})/);
    if (m) {
      try {
        provider = JSON.parse(m[1].replace(/\\\//g, "/"));
      } catch {
        provider = null;
      }
    }
  }

  const nonce = window.wpApiSettings?.nonce || document.querySelector('meta[name="wp-api-nonce"]')?.content;
  let wp = { id: null, email: null, name: null };
  if (nonce) {
    const r = await fetch(`${o}/wp-json/wp/v2/users/me?context=edit`, {
      credentials: "include",
      headers: { Accept: "application/json", "X-WP-Nonce": nonce },
    });
    if (r.ok) {
      wp = await r.json();
    } else {
      console.warn("WP REST /users/me", r.status, "(normal on some hosted WP — use Account details for email)");
    }
  }

  const email =
    document.querySelector("#account_email")?.value?.trim() ||
    document.querySelector('input[name="account_email"]')?.value?.trim() ||
    wp.email ||
    null;

  const row = {
    site: o,
    woo_logged_in: wooLoggedIn,
    greet_snippet: greet.slice(0, 80) || null,
    email,
    wp_user_id: wp.id,
    wp_name: wp.name,
    propel_auth_url: provider?.authUrl ?? null,
    propel_logged_in_at: localStorage.getItem("__PROPEL_AUTH_LOGGED_IN_AT"),
    propel_logged_out_at: localStorage.getItem("__PROPEL_AUTH_LOGGED_OUT_AT"),
  };

  console.table(row);
  if (wooLoggedIn && row.propel_logged_in_at && !row.propel_logged_out_at) {
    console.info("PropelAuth browser session present — open Claro /en/dashboard in this same browser for SSO.");
  }
  if (!email) {
    console.info("Open My account → Account details, then run again to read email from the form.");
  }
  return row;
})();