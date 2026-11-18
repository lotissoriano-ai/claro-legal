import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";

const customerNav = (locale: string) => [
  { href: `/${locale}/dashboard`, label: "Overview", icon: "◫" },
  { href: `/${locale}/matters`, label: "My matters", icon: "§" },
  { href: `/${locale}/account/settings`, label: "Settings", icon: "⚙" },
];

export default async function AccountSettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return (
    <DashboardShell
      title="Account & notifications"
      subtitle="Email updates and optional WhatsApp reminders—never with case details in the message."
      role="Client"
      nav={customerNav(locale)}
    >
      <Panel title="Communication preferences">
        <p className="timeline-meta" style={{ margin: 0 }}>
          WhatsApp opt-in and consent timestamps are stored by notification-service when the BFF
          is connected. Messages include a login link only, per platform security policy.
        </p>
      </Panel>
    </DashboardShell>
  );
}
