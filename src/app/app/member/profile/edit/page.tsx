import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProfileEditor, type ProfileInitial } from "@/components/member/ProfileEditor";
import { IconArrowLeft } from "@/components/icons";

export default async function EditProfilePage() {
  const user = await requireRole("MEMBER");
  if (!user.onboardingComplete) redirect("/onboarding");

  const [profile, churches] = await Promise.all([
    prisma.memberProfile.findUnique({ where: { userId: user.id } }),
    prisma.church.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);

  const initial: ProfileInitial = {
    name: user.name,
    phone: profile?.phone ?? "",
    gender: profile?.gender ?? "UNSPECIFIED",
    maritalStatus: profile?.maritalStatus ?? "UNSPECIFIED",
    dateOfBirth: profile?.dateOfBirth ? profile.dateOfBirth.toISOString().slice(0, 10) : "",
    occupation: profile?.occupation ?? "",
    country: profile?.country ?? "",
    region: profile?.region ?? "",
    city: profile?.city ?? "",
    address: profile?.address ?? "",
    postalCode: profile?.postalCode ?? "",
    religion: profile?.religion ?? "",
    denomination: profile?.denomination ?? "",
    churchRole: profile?.churchRole ?? "",
    profileImageUrl: profile?.profileImageUrl ?? "",
    givingStyle: profile?.givingStyle ?? "UNSPECIFIED",
    causes: profile?.causes ?? [],
    preferredCurrency: user.preferredCurrency,
    homeChurchId: user.homeChurchId ?? "",
  };

  return (
    <div className="space-y-5">
      <Link href="/app/member/profile" className="inline-flex items-center gap-1 text-sm font-medium text-ink-soft">
        <IconArrowLeft width={16} height={16} /> Settings
      </Link>
      <header>
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Edit profile</h1>
        <p className="text-sm text-ink-faint">Your photo, details, and giving preferences.</p>
      </header>

      <ProfileEditor initial={initial} churches={churches} email={user.email} />
    </div>
  );
}
