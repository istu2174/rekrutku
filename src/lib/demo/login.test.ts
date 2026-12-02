import { demoSignIn } from "./login";

const env = { DEMO_EMAIL: "demo@rekrutku.example", DEMO_PASSWORD: "rahasia-demo-123" };

test("demo login restores credentials before signing in", async () => {
  const calls: string[] = [];
  const deps = {
    findDemoUserId: async () => {
      calls.push("find");
      return "demo-id";
    },
    updateUser: vi.fn(async (id: string, attrs: { email: string; password: string }) => {
      calls.push(`update:${id}:${attrs.email}:${attrs.password}`);
      return { error: null };
    }),
    signIn: vi.fn(async (email: string, password: string) => {
      calls.push(`signin:${email}:${password}`);
      return { error: null };
    }),
  };
  expect(await demoSignIn(deps, env)).toEqual({ ok: true });
  expect(calls).toEqual([
    "find",
    "update:demo-id:demo@rekrutku.example:rahasia-demo-123",
    "signin:demo@rekrutku.example:rahasia-demo-123",
  ]);
});

test("demo login reports a missing demo user instead of throwing", async () => {
  const deps = {
    findDemoUserId: async () => null,
    updateUser: vi.fn(),
    signIn: vi.fn(),
  };
  expect(await demoSignIn(deps, env)).toEqual({ ok: false, message: "Akun demo belum disiapkan." });
  expect(deps.signIn).not.toHaveBeenCalled();
});

test("demo login reports a failed sign in", async () => {
  const deps = {
    findDemoUserId: async () => "demo-id",
    updateUser: async () => ({ error: null }),
    signIn: async () => ({ error: { message: "nope" } }),
  };
  expect(await demoSignIn(deps, env)).toMatchObject({ ok: false });
});
