import { NextResponse, type NextRequest } from "next/server";
import { serverEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { createServerClient } from "@/lib/supabase/server";
import { demoSignIn } from "@/lib/demo/login";

export async function POST(req: NextRequest) {
  const admin = createAdminClient();
  const supabase = await createServerClient();
  const result = await demoSignIn(
    {
      findDemoUserId: async () => {
        const { data } = await admin.from("companies").select("owner_id").eq("is_demo", true).maybeSingle();
        return data?.owner_id ?? null;
      },
      updateUser: (id, attrs) => admin.auth.admin.updateUserById(id, { ...attrs, email_confirm: true }),
      signIn: (email, password) => supabase.auth.signInWithPassword({ email, password }),
    },
    serverEnv(),
  );
  const target = result.ok ? "/app" : `/masuk?error=${encodeURIComponent(result.message)}`;
  return NextResponse.redirect(new URL(target, req.url), 303);
}
