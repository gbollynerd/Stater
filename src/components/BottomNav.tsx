"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconHome,
  IconWallet,
  IconProjects,
  IconQR,
  IconPayout,
  IconHistory,
  IconUser,
  IconPlus,
} from "@/components/icons";

type Item = { href: string; label: string; Icon: (p: any) => JSX.Element };

const memberLeft: Item[] = [
  { href: "/app/member", label: "Home", Icon: IconHome },
  { href: "/app/member/wallet", label: "Wallet", Icon: IconWallet },
];
const memberRight: Item[] = [
  { href: "/app/member/projects", label: "Discover", Icon: IconProjects },
  { href: "/app/member/profile", label: "Profile", Icon: IconUser },
];

const churchNav: Item[] = [
  { href: "/app/church", label: "Home", Icon: IconHome },
  { href: "/app/church/projects", label: "Projects", Icon: IconProjects },
  { href: "/app/church/payments", label: "Payments", Icon: IconHistory },
  { href: "/app/church/paypoints", label: "Pay-points", Icon: IconQR },
  { href: "/app/church/payouts", label: "Payouts", Icon: IconPayout },
];

function Tab({ item, active }: { item: Item; active: boolean }) {
  const { href, label, Icon } = item;
  return (
    <Link
      href={href}
      className={`flex flex-1 flex-col items-center gap-1 rounded-lg py-1.5 text-[11px] font-medium transition-colors ${
        active ? "text-ink" : "text-ink-faint hover:text-ink-soft"
      }`}
    >
      <Icon width={22} height={22} strokeWidth={active ? 2.2 : 1.8} />
      {label}
    </Link>
  );
}

export function BottomNav({ role }: { role: "MEMBER" | "CHURCH" }) {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href;

  if (role === "CHURCH") {
    return (
      <nav className="sticky bottom-0 z-20 border-t border-slate-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[460px] items-stretch justify-around px-2 py-2">
          {churchNav.map((item) => (
            <Tab key={item.href} item={item} active={isActive(item.href)} />
          ))}
        </div>
      </nav>
    );
  }

  return (
    <nav className="sticky bottom-0 z-20 border-t border-slate-100 bg-white/95 backdrop-blur">
      <div className="relative mx-auto flex max-w-[460px] items-stretch justify-around px-2 py-2">
        {memberLeft.map((item) => (
          <Tab key={item.href} item={item} active={isActive(item.href)} />
        ))}

        {/* Floating give action (matches the finance-app center button) */}
        <div className="flex w-16 shrink-0 justify-center">
          <Link
            href="/app/member/give"
            aria-label="Give"
            className="absolute -top-6 flex h-14 w-14 items-center justify-center rounded-full bg-coin-500 text-ink shadow-pop ring-4 ring-canvas transition-transform hover:scale-105"
          >
            <IconPlus width={26} height={26} strokeWidth={2.4} />
          </Link>
        </div>

        {memberRight.map((item) => (
          <Tab key={item.href} item={item} active={isActive(item.href)} />
        ))}
      </div>
    </nav>
  );
}
