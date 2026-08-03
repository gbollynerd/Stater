import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import { prisma } from "@/lib/prisma";
import { LogoTile } from "@/components/ui";
import {
  IconUser,
  IconLock,
  IconBell,
  IconWallet,
  IconRepeat,
  IconInfo,
  IconLogout,
  IconChevronRight,
} from "@/components/icons";

type Row = { href: string; label: string; Icon: (p: any) => JSX.Element; tile: string };

const groups: { title: string; rows: Row[] }[] = [
  {
    title: "Account",
    rows: [
      { href: "/app/member/profile/edit", label: "Edit profile", Icon: IconUser, tile: "bg-tile-sage" },
      { href: "/app/member/profile/security", label: "Security", Icon: IconLock, tile: "bg-tile-blue" },
      { href: "/app/member/profile/preferences", label: "Notifications & appearance", Icon: IconBell, tile: "bg-tile-gold" },
    ],
  },
  {
    title: "Payments",
    rows: [
      { href: "/app/member/profile/payments", label: "Payment methods & banks", Icon: IconWallet, tile: "bg-tile-rose" },
      { href: "/app/member/auto", label: "Automatic payments", Icon: IconRepeat, tile: "bg-tile-lilac" },
    ],
  },
  {
    title: "Support & about",
    rows: [{ href: "/app/member/profile/about", label: "Help, terms & the Stater story", Icon: IconInfo, tile: "bg-tile-sage" }],
  },
];

export default async function ProfilePage() {
  const user = await requireRole("MEMBER");
  if (!user.onboardingComplete) redirect("/onboarding");
  const profile = await prisma.memberProfile.findUnique({ where: { userId: user.id } });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">Settings</h1>
      </header>

      {/* Identity card */}
      <Link href="/app/member/profile/edit" className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-card">
        {profile?.profileImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.profileImageUrl} alt="" className="h-14 w-14 rounded-full object-cover" />
        ) : (
          <div className="rounded-full">
            <LogoTile name={user.name} seed="blue" size={56} />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-bold text-ink">{user.name}</p>
          <p className="truncate text-xs text-ink-faint">{user.email}</p>
        </div>
        <IconChevronRight width={18} height={18} className="text-ink-faint" />
      </Link>

      {groups.map((g) => (
        <section key={g.title}>
          <h2 className="mb-2 text-sm font-semibold text-ink-faint">{g.title}</h2>
          <div className="overflow-hidden rounded-2xl bg-white shadow-card">
            {g.rows.map((r, i) => (
              <Link
                key={r.href}
                href={r.href}
                className={`flex items-center gap-3 px-4 py-3.5 ${i > 0 ? "border-t border-slate-100" : ""}`}
              >
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${r.tile} text-ink`}>
                  <r.Icon width={18} height={18} />
                </span>
                <span className="flex-1 text-sm font-semibold text-ink">{r.label}</span>
                <IconChevronRight width={18} height={18} className="text-ink-faint" />
              </Link>
            ))}
          </div>
        </section>
      ))}

      <section>
        <h2 className="mb-2 text-sm font-semibold text-ink-faint">Actions</h2>
        <form action={logoutAction} className="overflow-hidden rounded-2xl bg-white shadow-card">
          <button className="flex w-full items-center gap-3 px-4 py-3.5 text-left">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-tile-rose text-ink">
              <IconLogout width={18} height={18} />
            </span>
            <span className="flex-1 text-sm font-semibold text-ink">Log out</span>
          </button>
        </form>
      </section>

      <p className="pb-2 text-center text-xs text-ink-faint">Stater · Giving made effortless</p>
    </div>
  );
}
