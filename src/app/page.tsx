import { redirect } from "next/navigation";
import { getSession, homeFor } from "@/lib/auth";
import { CoinMark } from "@/components/icons";
import { LinkButton } from "@/components/ui";

export default async function Landing() {
  const session = await getSession();
  if (session) redirect(homeFor(session.role));

  return (
    <div className="app-frame flex flex-col">
      <div className="flex flex-1 flex-col justify-between px-6 pb-8 pt-14">
        <div>
          <div className="flex items-center gap-3">
            <CoinMark size={44} />
            <span className="text-xl font-extrabold tracking-tight text-ink">Stater</span>
          </div>

          <div className="mt-16">
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-ink">
              Giving made
              <br />
              <span className="text-brand-500">effortless.</span>
            </h1>
            <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-ink-soft">
              Pay your tithes and offerings, and support the projects your church cares about — all in a few taps.
            </p>
          </div>

          <div className="mt-10 rounded-2xl border border-brand-100 bg-white p-5 shadow-card">
            <p className="text-sm leading-relaxed text-ink-soft">
              <span className="font-semibold text-coin-600">Matthew 17:27</span> — a coin found in the fish&apos;s mouth
              paid the temple tax. Provision, right when it&apos;s needed. That&apos;s the heart of Stater.
            </p>
          </div>
        </div>

        <div className="mt-10 space-y-3">
          <LinkButton href="/signup" className="w-full">
            Get started
          </LinkButton>
          <LinkButton href="/login" variant="outline" className="w-full">
            I already have an account
          </LinkButton>
        </div>
      </div>
    </div>
  );
}
