import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession, homeFor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CoinMark } from "@/components/icons";
import { SignupForm } from "@/components/auth/SignupForm";
import { SocialButtons } from "@/components/auth/SocialButtons";

export default async function SignupPage() {
  const session = await getSession();
  if (session) redirect(homeFor(session.role));

  const churches = await prisma.church.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="app-frame flex flex-col px-6 pb-10 pt-14">
      <Link href="/" className="flex items-center gap-2">
        <CoinMark size={36} />
        <span className="text-lg font-extrabold tracking-tight text-ink">Stater</span>
      </Link>

      <div className="mt-10">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">Create your account</h1>
        <p className="mt-1 text-sm text-ink-soft">Give faithfully to your church and the causes you love.</p>
      </div>

      <div className="mt-6">
        <SignupForm churches={churches} />
      </div>

      <div className="mt-6">
        <SocialButtons />
      </div>

      <div className="mt-6 rounded-xl border border-brand-100 bg-brand-50/50 px-4 py-3 text-center text-sm text-ink-soft">
        Registering a church?{" "}
        <Link href="/signup/church" className="font-semibold text-brand-600">
          Set up a church account
        </Link>
      </div>

      <p className="mt-6 text-center text-sm text-ink-soft">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand-600">
          Sign in
        </Link>
      </p>
    </div>
  );
}
