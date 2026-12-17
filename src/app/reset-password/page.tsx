"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirmation = String(form.get("confirmation") ?? "");
    if (password.length < 8) { toast.error("Use at least 8 characters for your password."); return; }
    if (password !== confirmation) { toast.error("The passwords do not match."); return; }
    const supabase = createClient();
    if (!supabase) { toast.error("Supabase is not configured."); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Your password has been updated.");
    router.replace("/account");
    router.refresh();
  }

  return <main className="auth-page"><section className="auth-card"><div className="eyebrow">DIZI KEYCHAIN ACCOUNT</div><h1>Choose a new password.</h1><p>Use at least eight characters.</p><form className="auth-fields" onSubmit={submit}><label>New password<input name="password" type="password" autoComplete="new-password" minLength={8} required/></label><label>Confirm password<input name="confirmation" type="password" autoComplete="new-password" minLength={8} required/></label><button className="button button-dark full-button" disabled={busy}>{busy ? "Saving…" : "Update password"}</button></form></section></main>;
}
