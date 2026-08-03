import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { Card, SectionTitle } from "@/components/ui";
import { ThemeToggle } from "@/components/member/ThemeToggle";
import { NotificationsForm } from "@/components/member/NotificationsForm";
import { IconArrowLeft } from "@/components/icons";

export default async function PreferencesPage() {
  const user = await requireRole("MEMBER");

  return (
    <div className="space-y-5">
      <Link href="/app/member/profile" className="inline-flex items-center gap-1 text-sm font-medium text-ink-soft">
        <IconArrowLeft width={16} height={16} /> Settings
      </Link>
      <header>
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Notifications &amp; appearance</h1>
      </header>

      <Card className="p-5">
        <SectionTitle>Appearance</SectionTitle>
        <ThemeToggle current={user.theme === "DARK" ? "DARK" : "LIGHT"} />
      </Card>

      <Card className="p-5">
        <SectionTitle>Notifications</SectionTitle>
        <NotificationsForm email={user.notifyByEmail} push={user.notifyByPush} />
      </Card>
    </div>
  );
}
