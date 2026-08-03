import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import { Card, SectionTitle } from "@/components/ui";
import { ChangePasswordForm } from "@/components/member/ChangePasswordForm";
import { IconArrowLeft, IconLogout } from "@/components/icons";

export default async function SecurityPage() {
  await requireRole("MEMBER");
  return (
    <div className="space-y-5">
      <Link href="/app/member/profile" className="inline-flex items-center gap-1 text-sm font-medium text-ink-soft">
        <IconArrowLeft width={16} height={16} /> Settings
      </Link>
      <header>
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Security</h1>
      </header>

      <Card className="p-5">
        <SectionTitle>Change password</SectionTitle>
        <ChangePasswordForm />
      </Card>

      <Card className="p-5">
        <SectionTitle>Sessions</SectionTitle>
        <p className="mb-3 text-sm text-ink-soft">Signed in on this device. Log out to end this session.</p>
        <form action={logoutAction}>
          <button className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-ink-soft">
            <IconLogout width={18} height={18} /> Log out
          </button>
        </form>
      </Card>
    </div>
  );
}
