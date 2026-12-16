"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useToast } from "./ToastProvider";

export function AuthRegisterForm() {
  const router = useRouter();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");

    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          password,
          dateOfBirth: dateOfBirth || null,
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        setServerError(
          payload?.error?.message || "Could not create your account. Please try again."
        );
        setSubmitting(false);
        return;
      }

      showToast({
        title: "Account created",
        message: "Welcome to MediVault. Your personal vault is ready.",
        variant: "success",
      });

      router.push("/dashboard");
      router.refresh();
    } catch {
      setServerError("Network error while creating account. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-7 space-y-4">
      {serverError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#991B1B]"
        >
          {serverError}
        </div>
      ) : null}

      <div>
        <label
          htmlFor="register-name"
          className="block text-sm font-medium text-neutral-800"
        >
          Full name
        </label>
        <input
          id="register-name"
          name="fullName"
          type="text"
          autoComplete="name"
          enterKeyHint="next"
          required
          minLength={2}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Claire Bennett"
          className="mv-input mt-1.5 block w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#C81E1E] focus:outline-none"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="register-email"
            className="block text-sm font-medium text-neutral-800"
          >
            Email address
          </label>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="username"
            spellCheck={false}
            enterKeyHint="next"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mv-input mt-1.5 block w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#C81E1E] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="register-dob"
            className="block text-sm font-medium text-neutral-800"
          >
            Date of birth <span className="font-normal text-neutral-400">(optional)</span>
          </label>
          <input
            id="register-dob"
            name="dateOfBirth"
            type="date"
            autoComplete="bday"
            enterKeyHint="next"
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            className="mv-input mt-1.5 block w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 focus:border-[#C81E1E] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="register-password"
            className="block text-sm font-medium text-neutral-800"
          >
            Password
          </label>
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600 hover:text-neutral-900"
          >
            {showPassword ? (
              <>
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hide</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Show</span>
              </>
            )}
          </button>
        </div>

        <p id="register-password-rules" className="mt-1 text-xs text-neutral-500">
          Use at least 8 characters with uppercase, lowercase, a number, and a symbol.
        </p>

        <input
          id="register-password"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          enterKeyHint="done"
          required
          minLength={8}
          pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[\W_]).{8,}"
          aria-describedby="register-password-rules"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Create a strong password"
          className="mv-input mt-1.5 block w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#C81E1E] focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C81E1E] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#991B1B] disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Creating account...</span>
          </>
        ) : (
          <span>Create account</span>
        )}
      </button>

      <p className="text-center text-sm text-neutral-600">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#C81E1E] hover:text-[#991B1B]"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
