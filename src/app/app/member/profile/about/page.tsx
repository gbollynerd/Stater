import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { Card, SectionTitle } from "@/components/ui";
import { CoinMark, IconArrowLeft } from "@/components/icons";

export default async function AboutPage() {
  await requireRole("MEMBER");
  return (
    <div className="space-y-5">
      <Link href="/app/member/profile" className="inline-flex items-center gap-1 text-sm font-medium text-ink-soft">
        <IconArrowLeft width={16} height={16} /> Settings
      </Link>
      <header>
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Help, terms &amp; about</h1>
      </header>

      <Card className="p-5">
        <div className="mb-3 flex items-center gap-2">
          <CoinMark size={32} />
          <span className="text-base font-extrabold tracking-tight text-ink">Stater</span>
        </div>
        <p className="text-sm leading-relaxed text-ink-soft">
          The name Stater comes from <span className="font-semibold text-ink">Matthew 17:27</span> — the coin found in the
          fish&apos;s mouth that paid the temple tax. Provision, exactly when it&apos;s needed. Stater makes faithful,
          recurring giving as easy as a tap, and church fund collection transparent and organised.
        </p>
      </Card>

      <Card className="p-5">
        <SectionTitle>Help &amp; support</SectionTitle>
        <p className="text-sm text-ink-soft">
          Need a hand? Email{" "}
          <a href="mailto:support@stater.app" className="font-semibold text-ink underline">
            support@stater.app
          </a>{" "}
          and we&apos;ll get back to you.
        </p>
      </Card>

      <Card className="p-5">
        <SectionTitle>Terms &amp; privacy</SectionTitle>
        <p className="text-sm leading-relaxed text-ink-soft">
          By using Stater you agree to give responsibly and to our processing of your data to operate the service. We
          never sell your data. You can export or delete your account data at any time by contacting support. Payments in
          this preview are simulated and no real money moves.
        </p>
      </Card>
    </div>
  );
}
