import { redirect } from "next/navigation";
import { AppNavbar } from "@/components/AppNavbar";
import { authService } from "@/services/auth/authService";

export default async function PortalLayout({ children }) {
  const patient = await authService.getCurrentPatient();

  if (!patient) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-neutral-900">
      <AppNavbar patient={patient} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}
