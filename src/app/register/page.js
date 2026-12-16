import Image from "next/image";
import { redirect } from "next/navigation";
import { AuthRegisterForm } from "@/components/AuthRegisterForm";
import { BrandLogo } from "@/components/BrandLogo";
import { authService } from "@/services/auth/authService";

export default async function RegisterPage() {
  const patient = await authService.getCurrentPatient();
  if (patient) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen grid bg-white lg:grid-cols-12">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-6 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <BrandLogo href="/" />
          <h1 className="mt-8 text-2xl font-bold tracking-tight text-neutral-900">
            Create your patient account
          </h1>
          <p className="mt-1.5 text-sm text-neutral-600">
            Start storing and organizing your medical PDFs securely.
          </p>

          <AuthRegisterForm />
        </div>
      </div>

      <div className="hidden lg:flex lg:col-span-6 items-center justify-center bg-[#FAFAFA] border-l border-neutral-200 p-12">
        <div className="w-full max-w-md">
          <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
            <Image
              src="/images/auth-care.jpg"
              alt="Clean white medical tablet, red-tabbed patient folder, and stethoscope"
              width={900}
              height={1200}
              priority
              className="aspect-[3/4] w-full object-cover"
            />
          </div>
          <p className="mt-4 text-center text-xs font-medium text-neutral-500">
            MediVault &middot; Organized Health History
          </p>
        </div>
      </div>
    </div>
  );
}
