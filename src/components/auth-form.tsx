"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [busy, setBusy] = useState(false);
  const isSignup = mode === "signup";
  const router = useRouter();

  async function submit(formData: FormData) {
    const email = String(formData.get("email") || "").trim().toLowerCase();
    const password = String(formData.get("password") || "");
    const name = String(formData.get("name") || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || (isSignup && name.length < 2)) {
      toast.error("Check your details. Passwords need at least 8 characters.");
      return;
    }
    const supabase = createClient();
    if (!supabase) { toast.error("Add your Supabase URL and anon key to .env.local first."); return; }
    setBusy(true);
    const result = isSignup
      ? await supabase.auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: `${window.location.origin}/auth/callback?next=/account` } })
      : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (result.error) { toast.error(result.error.message); return; }
    if (isSignup && !result.data.session) { toast.success("Check your email to confirm your account."); return; }
    router.push("/account");
    router.refresh();
  }

  async function signInWithGoogle() {
    const supabase = createClient();
    if (!supabase) { toast.error("Add your Supabase environment values first."); return; }
    setBusy(true);
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth/callback?next=/account` } });
    if (error) { setBusy(false); toast.error(error.message); }
  }

  async function sendPasswordReset() {
    const email = prompt("Enter your account email");
    if (!email) return;
    const supabase = createClient();
    if (!supabase) { toast.error("Supabase is not configured."); return; }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: `${window.location.origin}/auth/callback?next=/reset-password` });
    if (error) toast.error(error.message);
    else toast.success("Password reset email sent.");
  }

  return <div className="auth-card"><div className="eyebrow">DIZI KEYCHAIN ACCOUNT</div><h1>{isSignup ? "Create your account" : "Welcome back."}</h1><p>Save your orders and keep your profile close.</p><button className="google-button" onClick={signInWithGoogle} disabled={busy}><span>G</span> Continue with Google</button><div className="auth-divider"><span>or use email</span></div><form action={submit} className="auth-fields">{isSignup && <label>Your name<input name="name" autoComplete="name" required minLength={2}/></label>}<label>Email address<input type="email" name="email" autoComplete="email" required/></label><label>Password<input type="password" name="password" autoComplete={isSignup ? "new-password" : "current-password"} required minLength={8}/></label><button className="button button-dark full-button" disabled={busy}>{busy ? "Please wait…" : isSignup ? "Create account" : "Sign in"}</button></form><p className="auth-bottom">{isSignup ? "Already have an account?" : "New to Dizi?"} <Link href={isSignup ? "/login" : "/signup"}>{isSignup ? "Sign in" : "Create account"}</Link></p>{!isSignup && <p className="auth-bottom"><button className="link-button" onClick={sendPasswordReset}>Forgot password?</button></p>}</div>;
}
