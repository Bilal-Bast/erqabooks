import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { AdminNav } from "@/components/admin/AdminNav";

async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <AdminNav />
      <main className="min-w-0 flex-1 p-4 sm:p-8">
        <Suspense fallback={<Spinner />}>
          <AdminGate>{children}</AdminGate>
        </Suspense>
      </main>
    </div>
  );
}

function Spinner() {
  return (
    <div className="grid h-64 place-items-center">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-gold-200 border-t-burgundy-700" />
    </div>
  );
}
