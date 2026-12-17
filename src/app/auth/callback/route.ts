import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url=new URL(request.url); const code=url.searchParams.get("code"); const requestedNext=url.searchParams.get("next")||"/account";
  let next = new URL("/account", url.origin);
  try { const candidate = new URL(requestedNext, url.origin); if (candidate.origin === url.origin) next = candidate; } catch { /* Keep the account fallback for malformed redirect targets. */ }
  if(code){const supabase=await createClient();if(supabase){const {error}=await supabase.auth.exchangeCodeForSession(code);if(!error)return NextResponse.redirect(next);}}
  return NextResponse.redirect(new URL("/login?error=oauth",url.origin));
}
