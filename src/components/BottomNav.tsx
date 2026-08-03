"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconHome,
  IconWallet,
  IconGive,
  IconProjects,
  IconHistory,
  IconQR,
  IconPayout,
} from "@/components/icons";

type Item = { href: string; label: string; Icon: (p: any) => JSX.Element };

const memberNav: Item[] = [
  { href: "/app/member", label: "Home", Icon: IconHome },
  { href: "/app/member/wallet", label: "Wallet", Icon: IconWallet },
  { href: "/app/member/give", label: "Give", Icon: IconGive },
  { href: "/app/member/projects", label: "Projects", Icon: IconProjects },
  { href: "/app/member/history", label: "History", Icon: IconHistory },
];

const churchNav: Item[] = [
  { href: "/app/church", label: "Home", Icon: IconHome },
  { href: "/app/church/projects", label: "Projects", Icon: IconProjects },
  { href: "/app/church/paypoints", label: "Pay-points", Icon: IconQR },
  { href: "/app/church/payouts", label: "Payouts", Icon: IconPayout },
];

export function BottomNav({ role }: { role: "MEMBER" | "CHURCH" }) {
  const pathname = usePathname();
  const items = role === "CHURCH" ? churchNav : memberNav;

  return (
    <nav className="pointer-events-auto sticky bottom-0 z-20 border-t border-slate-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[460px] items-stretch justify-around px-2 py-2">
        {items.map(({ href, label, Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-1 flex-col items-center gap-1 rounded-lg py-1.5 text-[11px] font-medium transition-colors ${
                active ? "text-brand-600" : "text-ink-faint hover:text-ink-soft"
              }`}
            >
              <Icon width={22} height={22} strokeWidth={active ? 2.1 : 1.8} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
