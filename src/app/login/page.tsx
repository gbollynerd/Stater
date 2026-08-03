import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession, homeFor } from "@/lib/auth";
import { CoinMark } from "@/components/icons";
import { LoginForm } from "@/components/auth/LoginForm";
import { SocialButtons } from "@/components/auth/SocialButtons";

export default async function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
  const session = await getSession();
  if (session) redirect(homeFor(session.role));
  const next = searchParams.next && searchParams.next.startsWith("/app") ? searchParams.next : undefined;

  return (
    <div className="app-frame flex flex-col px-6 pb-10 pt-14">
      <Link href="/" className="flex items-center gap-2">
        <CoinMark size={36} />
        <span className="text-lg font-extrabold tracking-tight text-ink">Stater</span>
      </Link>

      <div className="mt-12">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">Welcome back</h1>
        <p className="mt-1 text-sm text-ink-soft">{next ? "Sign in to complete your gift." : "Sign in to keep giving."}</p>
      </div>

      <div className="mt-8">
        <LoginForm next={next} />
      </div>

      <div className="mt-6">
        <SocialButtons />
      </div>

      <p className="mt-6 text-center text-sm text-ink-soft">
        New to Stater?{" "}
        <Link href="/signup" className="font-semibold text-brand-600">
          Create an account
        </Link>
      </p>

      <div className="mt-10 rounded-xl bg-slate-100 px-4 py-3 text-center text-xs leading-relaxed text-ink-soft">
        <span className="font-semibold">Demo logins</span> (password: <code>password123</code>)
        <br />
        member@stater.app &nbsp;·&nbsp; grace@stater.app
      </div>
    </div>
  );
}
