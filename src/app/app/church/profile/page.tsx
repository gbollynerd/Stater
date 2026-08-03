import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import { prisma } from "@/lib/prisma";
import { ChurchProfileForm, type ChurchInitial } from "@/components/church/ChurchProfileForm";
import { IconLogout } from "@/components/icons";

export default async function ChurchProfilePage() {
  const user = await requireRole("CHURCH");
  const church = await prisma.church.findUnique({ where: { ownerUserId: user.id } });
  if (!church) redirect("/login");

  const initial: ChurchInitial = {
    name: church.name,
    tagline: church.tagline ?? "",
    watchword: church.watchword ?? "",
    denomination: church.denomination ?? "",
    city: church.city ?? "",
    colorSeed: church.colorSeed,
    logoUrl: church.logoUrl ?? "",
    coverImageUrl: church.coverImageUrl ?? "",
    galleryUrls: (church.galleryUrls ?? []).join("\n"),
    yearFounded: church.yearFounded ? String(church.yearFounded) : "",
    phone: church.phone ?? "",
    email: church.email ?? "",
    address: church.address ?? "",
    website: church.website ?? "",
    cacNumber: church.cacNumber ?? "",
    tin: church.tin ?? "",
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Church profile</h1>
        <p className="text-sm text-ink-faint">This is what members see when they pick your church.</p>
      </header>

      <ChurchProfileForm initial={initial} />

      <form action={logoutAction}>
        <button className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3.5 text-sm font-semibold text-ink-soft">
          <IconLogout width={18} height={18} /> Log out
        </button>
      </form>
    </div>
  );
}
