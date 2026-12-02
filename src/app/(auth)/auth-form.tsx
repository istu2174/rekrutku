"use client";

import { useActionState } from "react";
import { Field, inputClass } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import type { AuthState } from "./actions";

export function AuthForm({
  action,
  mode,
  initialError,
}: {
  action: (s: AuthState, f: FormData) => Promise<AuthState>;
  mode: "daftar" | "masuk";
  initialError?: string;
}) {
  const [state, formAction, pending] = useActionState(action, { errors: initialError ? { form: initialError } : {} });
  const e = state.errors ?? {};
  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {mode === "daftar" && (
        <Field label="Nama perusahaan" error={e.company}>
          <input name="company" className={inputClass} autoComplete="organization" required />
        </Field>
      )}
      <Field label="Email" error={e.email}>
        <input name="email" type="email" className={inputClass} autoComplete="email" required />
      </Field>
      <Field label="Password" error={e.password} hint={mode === "daftar" ? "Minimal 8 karakter." : undefined}>
        <input
          name="password"
          type="password"
          className={inputClass}
          autoComplete={mode === "daftar" ? "new-password" : "current-password"}
          required
        />
      </Field>
      {e.form && (
        <p role="alert" className="rounded-lg border-2 border-danger bg-[#ffe4e1] px-3 py-2 text-sm font-medium">
          {e.form}
        </p>
      )}
      <Button type="submit" disabled={pending} className="mt-2 w-full">
        {pending ? "Memproses…" : mode === "daftar" ? "Buat akun" : "Masuk"}
      </Button>
    </form>
  );
}
