import { requireUser } from "@/lib/auth";
import { BottomNav } from "@/components/BottomNav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const role = user.role === "CHURCH" ? "CHURCH" : "MEMBER";

  return (
    <div className="app-frame flex flex-col">
      <main className="no-scrollbar flex-1 overflow-y-auto px-5 pb-6 pt-6">{children}</main>
      <BottomNav role={role} />
    </div>
  );
}
