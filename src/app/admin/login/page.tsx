import { LogoMark } from "@/components/Logo";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata = { title: "Sign in" };

export default function AdminLoginPage() {
  return (
    <div className="grid min-h-screen place-items-center bg-burgundy-900 p-4">
      <div className="w-full max-w-sm rounded-xl border border-gold-500/30 bg-cream p-8 shadow-2xl">
        <div className="mb-6 flex flex-col items-center gap-2">
          <LogoMark className="h-14 w-14" />
          <h1 className="font-[family-name:var(--font-playfair)] text-2xl text-burgundy-800">ErqaBooks Admin</h1>
        </div>
        <AdminLoginForm />
      </div>
    </div>
  );
}
