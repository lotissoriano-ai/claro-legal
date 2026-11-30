"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLogoutFunction, useUser } from "@propelauth/nextjs/client";
import { signOutLandingPath } from "@/lib/signIn";
import { useState, type ReactNode } from "react";

import { ClaroBrand } from "@/components/brand/ClaroBrand";
import { SectionInfoTip } from "@/components/dashboard/SectionInfoTip";
import { panelHint } from "@/components/dashboard/panelHints";

export type NavItem = {
  href: string;
  label: string;
  icon?: string;
  disabled?: boolean;
  note?: string;
};

type DashboardShellProps = {
  title: string;
  subtitle: string;
  role: string;
  nav: NavItem[];
  children: ReactNode;
  backHref?: string;
  backLabel?: string;
  actions?: ReactNode;
};

export function DashboardShell({
  title,
  subtitle,
  role,
  nav,
  children,
  backHref,
  backLabel = "Back",
  actions,
}: DashboardShellProps) {
  const pathname = usePathname();
  const auth = useUser();
  const logout = useLogoutFunction();
  const [navOpen, setNavOpen] = useState(false);

  async function signOut() {
    await logout();
    window.location.assign(signOutLandingPath(pathname));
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
              {navOpen ? "Close" : "Menu"}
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
              const active =
                pathname === item.href ||
                (item.href !== nav[0]?.href && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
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
              <p className="sidebar-user">{auth.user.email}</p>
            ) : null}
            <button type="button" className="sidebar-signout" onClick={signOut}>
              <svg
                className="sidebar-signout-icon"
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Sign out
            </button>
            <Link href="/">← Portal home</Link>
          </div>
        </aside>
        <div className="main">
          <header className="topbar">
            <div className="topbar-lead">
              {backHref ? (
                <Link className="page-back" href={backHref}>
                  ← {backLabel}
                </Link>
              ) : null}
              <div className="topbar-title-row">
                <h1>{title}</h1>
                <SectionInfoTip text={subtitle} label={`About ${title}`} />
              </div>
            </div>
            {actions ? <div className="topbar-actions">{actions}</div> : null}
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
};

export function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <div className="stat-card">
      <div className="stat-label stat-label-row">
        <span>{label}</span>
        {hint ? <SectionInfoTip text={hint} label={label} /> : null}
      </div>
      <div className="stat-value">{value}</div>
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
  const tip = (hint ?? panelHint(title) ?? "").trim();
  return (
    <section className="panel">
      <div className="panel-header">
        <h2 className="panel-title-row">
          <span>{title}</span>
          {tip ? <SectionInfoTip text={tip} label={`About ${title}`} /> : null}
        </h2>
        {action}
      </div>
      <div className="panel-body">{children}</div>
    </section>
  );
}
