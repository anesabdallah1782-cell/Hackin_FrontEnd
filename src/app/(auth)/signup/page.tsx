"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { AuthLayout, authButtonClass, authInputClass } from "@/components/AuthLayout";
import { useAuth } from "@/lib/auth";
import { useWilayas } from "@/lib/hooks";

function safeNext(next: string | null): string {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

function SignupForm() {
  const { signup } = useAuth();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const wilayas = useWilayas();
  const [form, setForm] = useState({ full_name: "", email: "", password: "", phone: "", wilaya: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const set = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await signup({ ...form, phone: form.phone.replace(/\s/g, "") || null });
      router.replace(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign up failed");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col">
      <h2 className="text-center text-[32px] font-bold text-forest">Sign Up</h2>
      <div className="mt-8 flex flex-col gap-[38px]">
        <input
          required
          minLength={2}
          autoComplete="name"
          placeholder="User Name"
          value={form.full_name}
          onChange={set("full_name")}
          className={authInputClass}
        />
        <input
          type="email"
          required
          autoComplete="email"
          placeholder="Example@gmail.com"
          value={form.email}
          onChange={set("email")}
          className={authInputClass}
        />
        <input
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="Password"
          title="At least 8 characters, with a letter and a digit"
          value={form.password}
          onChange={set("password")}
          className={authInputClass}
        />
        <input
          type="tel"
          autoComplete="tel"
          placeholder="Phone number"
          pattern="\+?[0-9 ]{9,18}"
          value={form.phone}
          onChange={set("phone")}
          className={authInputClass}
        />
        <select required value={form.wilaya} onChange={set("wilaya")} className={authInputClass}>
          <option value="" disabled>
            Wilaya
          </option>
          {wilayas.map((w) => (
            <option key={w.code} value={w.name}>
              {String(w.code).padStart(2, "0")} - {w.name}
            </option>
          ))}
        </select>
        <button type="submit" disabled={busy} className={authButtonClass}>
          {busy ? "Creating account…" : "Sign Up"}
        </button>
      </div>
      {error && <p className="mt-4 text-center text-sm font-medium text-danger">{error}</p>}
      <p className="mt-8 text-center text-sm text-pine">
        Do you already have an account?{" "}
        <Link href={next === "/" ? "/login" : `/login?next=${encodeURIComponent(next)}`} className="hover:underline">
          Log In
        </Link>
      </p>
    </form>
  );
}

export default function SignupPage() {
  return (
    <AuthLayout>
      <Suspense>
        <SignupForm />
      </Suspense>
    </AuthLayout>
  );
}
