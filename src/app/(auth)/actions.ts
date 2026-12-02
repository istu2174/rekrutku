"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type AuthState = { errors?: Partial<Record<"company" | "email" | "password" | "form", string>> };

const SignUp = z.object({
  company: z.string().trim().min(2, "Nama perusahaan minimal 2 huruf.").max(80, "Nama perusahaan maksimal 80 huruf."),
  email: z.string().trim().email("Alamat email belum benar."),
  password: z.string().min(8, "Password minimal 8 karakter."),
});

function fieldErrors(err: z.ZodError): AuthState {
  const errors: AuthState["errors"] = {};
  for (const issue of err.issues) {
    const key = issue.path[0] as keyof NonNullable<AuthState["errors"]>;
    errors[key] ??= issue.message;
  }
  return { errors };
}

export async function signUp(_: AuthState, form: FormData): Promise<AuthState> {
  const parsed = SignUp.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fieldErrors(parsed.error);
  const supabase = await createServerClient();
  const { data, error } = await supabase.auth.signUp({ email: parsed.data.email, password: parsed.data.password });
  if (error || !data.user) {
    const taken = error?.message.toLowerCase().includes("registered");
    return { errors: taken ? { email: "Email ini sudah terdaftar. Silakan masuk." } : { form: "Pendaftaran gagal, coba lagi." } };
  }
  const { error: coErr } = await createAdminClient()
    .from("companies")
    .insert({ name: parsed.data.company, owner_id: data.user.id });
  if (coErr) return { errors: { form: "Akun dibuat, tapi perusahaan gagal disimpan. Coba lagi." } };
  redirect("/app");
}

const SignIn = z.object({
  email: z.string().trim().email("Alamat email belum benar."),
  password: z.string().min(1, "Password wajib diisi."),
});

export async function signIn(_: AuthState, form: FormData): Promise<AuthState> {
  const parsed = SignIn.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fieldErrors(parsed.error);
  const supabase = await createServerClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { errors: { form: "Email atau password salah." } };
  redirect("/app");
}

export async function signOut() {
  const supabase = await createServerClient();
  await supabase.auth.signOut();
  redirect("/masuk");
}
