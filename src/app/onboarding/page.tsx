import { redirect } from "next/navigation";
import { requireUser, homeFor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CoinMark } from "@/components/icons";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";

export default async function OnboardingPage() {
  const user = await requireUser();
  if (user.role !== "MEMBER") redirect(homeFor(user.role));
  if (user.onboardingComplete) redirect("/app/member");

  const churches = await prisma.church.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="app-frame flex flex-col px-6 pb-10 pt-12">
      <div className="mb-4 flex items-center gap-2">
        <CoinMark size={32} />
        <span className="text-base font-extrabold tracking-tight text-ink">Stater</span>
      </div>
      <OnboardingWizard churches={churches} defaultChurchId={user.homeChurchId} name={user.name} />
    </div>
  );
}
