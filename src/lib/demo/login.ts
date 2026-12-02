type Deps = {
  findDemoUserId: () => Promise<string | null>;
  updateUser: (id: string, attrs: { email: string; password: string }) => Promise<{ error: unknown }>;
  signIn: (email: string, password: string) => Promise<{ error: unknown }>;
};

// A visitor can change the shared demo user's email or password from the browser;
// restoring them on every demo login keeps the demo usable for the next person.
export async function demoSignIn(
  deps: Deps,
  env: { DEMO_EMAIL: string; DEMO_PASSWORD: string },
): Promise<{ ok: true } | { ok: false; message: string }> {
  const id = await deps.findDemoUserId();
  if (!id) return { ok: false, message: "Akun demo belum disiapkan." };
  const restored = await deps.updateUser(id, { email: env.DEMO_EMAIL, password: env.DEMO_PASSWORD });
  if (restored.error) return { ok: false, message: "Akun demo sedang tidak bisa dipakai." };
  const { error } = await deps.signIn(env.DEMO_EMAIL, env.DEMO_PASSWORD);
  if (error) return { ok: false, message: "Gagal masuk ke akun demo." };
  return { ok: true };
}
