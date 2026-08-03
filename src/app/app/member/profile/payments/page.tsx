import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, SectionTitle } from "@/components/ui";
import { PaymentMethods } from "@/components/member/PaymentMethods";
import { BankAccounts } from "@/components/member/BankAccounts";
import { IconArrowLeft } from "@/components/icons";

export default async function PaymentsSettingsPage() {
  const user = await requireRole("MEMBER");
  const [methods, banks] = await Promise.all([
    prisma.paymentMethod.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }),
    prisma.bankAccount.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <div className="space-y-5">
      <Link href="/app/member/profile" className="inline-flex items-center gap-1 text-sm font-medium text-ink-soft">
        <IconArrowLeft width={16} height={16} /> Settings
      </Link>
      <header>
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Payment methods &amp; banks</h1>
      </header>

      <Card className="p-5">
        <SectionTitle>Cards</SectionTitle>
        <PaymentMethods methods={methods} />
      </Card>

      <Card className="p-5">
        <SectionTitle>Bank accounts</SectionTitle>
        <BankAccounts accounts={banks} />
      </Card>
    </div>
  );
}
