"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLogoutFunction, useUser } from "@propelauth/nextjs/client";
import { signOutLandingPath } from "@/lib/signIn";
import { useWorkspaceSessionGuard } from "@/lib/useWorkspaceSessionGuard";
import { languageOf, ShellTopbarLocale, shellCopy } from "@/modules/m4-locale";
import { useState, type ReactNode } from "react";

import { ClaroBrand } from "@/components/brand/ClaroBrand";
import { HomeIcon, MailIcon, SignOutIcon } from "@/components/icons/UiIcons";
import { SectionInfoTip } from "@/components/dashboard/SectionInfoTip";
import { panelHint } from "@/components/dashboard/panelHints";

export type NavItem = {
  href: string;
  label: string;
  icon?: string;
  disabled?: boolean;
  note?: string;
  /** External link opens in a new tab (e.g. Purchase add-on → pricing site). */
  openInNewTab?: boolean;
};

type DashboardShellProps = {
  title: string;
  subtitle: string;
  role: string;
  nav: NavItem[];
  children: ReactNode;
  matterId?: string;
  backHref?: string;
  backLabel?: string;
  actions?: ReactNode;
  /** When false, hides the (i) tip beside the page title in the top bar. */
  showPageInfoTip?: boolean;
};

export function DashboardShell({
  title,
  subtitle,
  role,
  nav,
  children,
  matterId,
  backHref,
  backLabel = "Back",
  actions,
  showPageInfoTip = true,
}: DashboardShellProps) {
  const pathname = usePathname();
  const lang = languageOf(pathname.split("/").filter(Boolean)[0]);
  const shell = shellCopy(lang);
  const auth = useUser();
  const logout = useLogoutFunction();
  const [navOpen, setNavOpen] = useState(false);
  useWorkspaceSessionGuard();

  async function signOut() {
    try {
      await logout();
    } finally {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include", cache: "no-store" }).catch(
        () => undefined,
      );
      window.location.replace(signOutLandingPath(pathname));
    }
  }

  return (
    <div className="app-bg">
      <div className={`shell${navOpen ? " shell--nav-open" : ""}`}>
        <aside className="sidebar">
          <div className="sidebar-brand">
            <div className="sidebar-brand-row">
              <div className="sidebar-brand-text">
                <ClaroBrand variant="full" className="claro-brand-lockup--sidebar" />
                <span className="role-badge">{role}</span>
              </div>
              <button
                type="button"
                className="shell-nav-toggle"
                aria-expanded={navOpen}
                aria-controls="shell-main-nav"
                onClick={() => setNavOpen((open) => !open)}
              >
                {navOpen ? shell.nav.closeMenu : shell.nav.menu}
              </button>
            </div>
          </div>
          <nav id="shell-main-nav" className="sidebar-nav" aria-label="Main">
            {nav.map((item) => {
              if (item.disabled) {
                return (
                  <span key={item.label} className="nav-link nav-link--disabled" aria-disabled="true">
                    {item.icon ? <span className="nav-icon">{item.icon}</span> : null}
                    <span>
                      {item.label}
                      {item.note ? <span className="nav-note">{item.note}</span> : null}
                    </span>
                  </span>
                );
              }
              const href = item.href;
              const overviewHref = nav[0]?.href ?? href;
              const external = /^https?:\/\//i.test(href);
              const newTab = item.openInNewTab ?? external;
              const active =
                !external &&
                (pathname === href || (href !== overviewHref && pathname.startsWith(href)));
              if (external || newTab) {
                return (
                  <a
                    key={item.href + item.label}
                    href={href}
                    className={`nav-link${active ? " nav-link--active" : ""}`}
                    onClick={() => setNavOpen(false)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {item.icon ? <span className="nav-icon">{item.icon}</span> : null}
                    {item.label}
                  </a>
                );
              }
              return (
                <Link
                  key={item.href + item.label}
                  href={href}
                  prefetch={false}
                  className={`nav-link${active ? " nav-link--active" : ""}`}
                  onClick={() => setNavOpen(false)}
                >
                  {item.icon ? <span className="nav-icon">{item.icon}</span> : null}
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="sidebar-footer">
            {auth.loading ? null : auth.isLoggedIn ? (
              <p className="sidebar-footer-row sidebar-user" title={auth.user.email}>
                <MailIcon className="sidebar-footer-icon" />
                <span className="sidebar-user-email">{auth.user.email}</span>
              </p>
            ) : null}
            <button type="button" className="sidebar-footer-row sidebar-signout" onClick={signOut}>
              <SignOutIcon className="sidebar-footer-icon" />
              <span>{shell.nav.signOut}</span>
            </button>
            <Link className="sidebar-footer-row" href="/">
              <HomeIcon className="sidebar-footer-icon" />
              <span>{shell.nav.portalHome}</span>
            </Link>
          </div>
        </aside>
        <div className="main">
          <header className="topbar">
            {backHref ? (
              <Link className="page-back" href={backHref}>
                ← {backLabel}
              </Link>
            ) : null}
            <div className="topbar-title-row">
              <div className="topbar-title-group">
                <h1>{title}</h1>
                {showPageInfoTip && subtitle.trim() ? (
                  <SectionInfoTip text={subtitle} label={`About ${title}`} />
                ) : null}
              </div>
              <div className="topbar-actions">
                {actions}
                <ShellTopbarLocale matterId={matterId} />
              </div>
            </div>
          </header>
          <div className="content">{children}</div>
        </div>
      </div>
    </div>
  );
}

type StatCardProps = {
  label: string;
  value: string;
  hint?: string;
  /** Visible caption under the value (tooltips use `hint` only). */
  detail?: string;
  variant?: "default" | "kpi" | "highlight";
};

export function StatCard({ label, value, hint, detail, variant = "default" }: StatCardProps) {
  return (
    <div className={`stat-card${variant !== "default" ? ` stat-card--${variant}` : ""}`}>
      <div className="stat-label stat-label-row">
        <span>{label}</span>
        {hint ? <SectionInfoTip text={hint} label={label} /> : null}
      </div>
      <div className="stat-value">{value}</div>
      {detail ? (
        <p className="timeline-meta" style={{ margin: "0.35rem 0 0" }}>
          {detail}
        </p>
      ) : null}
    </div>
  );
}

export function Panel({
  title,
  hint,
  action,
  children,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const tip = hint !== undefined ? hint.trim() : (panelHint(title) ?? "").trim();
  const showTitle = Boolean(title.trim());
  return (
    <section className="panel">
      <div className="panel-header">
        {showTitle ? (
          <h2 className="panel-title-row">
            <span>{title}</span>
            {tip ? <SectionInfoTip text={tip} label={`About ${title}`} /> : null}
          </h2>
        ) : null}
        {action}
      </div>
      <div className="panel-body">{children}</div>
    </section>
  );
}
