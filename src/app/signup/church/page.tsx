import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession, homeFor } from "@/lib/auth";
import { CoinMark, IconChurch } from "@/components/icons";
import { ChurchSignupForm } from "@/components/auth/ChurchSignupForm";

export default async function ChurchSignupPage() {
  const session = await getSession();
  if (session) redirect(homeFor(session.role));

  return (
    <div className="app-frame flex flex-col px-6 pb-10 pt-14">
      <Link href="/" className="flex items-center gap-2">
        <CoinMark size={36} />
        <span className="text-lg font-extrabold tracking-tight text-ink">Stater</span>
      </Link>

      <div className="mt-10 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500 text-white">
          <IconChurch width={22} height={22} />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">Register your church</h1>
          <p className="mt-0.5 text-sm text-ink-soft">Receive tithes, offerings, and project gifts.</p>
        </div>
      </div>

      <div className="mt-8">
        <ChurchSignupForm />
      </div>

      <p className="mt-6 rounded-xl bg-slate-100 px-4 py-3 text-center text-xs leading-relaxed text-ink-faint">
        After registering, you&apos;ll add your logo, photos, and CAC / TIN details in your church profile.
      </p>

      <p className="mt-6 text-center text-sm text-ink-soft">
        Giving as an individual instead?{" "}
        <Link href="/signup" className="font-semibold text-brand-600">
          Create a member account
        </Link>
      </p>
    </div>
  );
}
