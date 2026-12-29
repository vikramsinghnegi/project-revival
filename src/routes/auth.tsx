import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { useEffect, useState } from "react";

import { Eyebrow } from "@/components/site/Section";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Aarvana Estates" },
      { name: "description", content: "Sign in to manage the Aarvana Estates website." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Sign in — Aarvana Estates" },
      { property: "og:description", content: "Sign in to manage the Aarvana Estates website." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const providerBtn =
  "h-12 w-full justify-center gap-2.5 rounded-sm px-3 text-sm font-medium shadow-none";

function AuthPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState<"google" | "lovable" | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailBusy, setEmailBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (active && data.user) void navigate({ to: "/admin", replace: true });
    });
    return () => {
      active = false;
    };
  }, [navigate]);

  async function signIn(provider: "google" | "lovable") {
    setError(null);
    setBusy(provider);
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      setBusy(null);
      setError("Sign-in did not complete. Please try again.");
      return;
    }
    if (result.redirected) return;
    await navigate({ to: "/admin", replace: true });
  }

  return (
    <section className="flex min-h-dvh items-center bg-secondary py-8">
      <div className="container-site">
        <div className="mx-auto max-w-md bg-card p-8 shadow-soft md:p-12">
          <a href="/" className="mb-6 inline-block text-sm underline">← Back to website</a>
          <Eyebrow>Owner area</Eyebrow>
          <h1 className="mt-6 text-4xl">Sign in</h1>
          <p className="mt-4 text-sm text-muted-foreground">
            This area is for the Aarvana Estates team to manage the website.
          </p>
          <div className="mt-8 space-y-3">
            <Button
              type="button"
              variant="outline"
              disabled={busy !== null}
              onClick={() => void signIn("google")}
              className={`${providerBtn} border-[#747775] bg-[#FFFFFF] text-[#1F1F1F] hover:bg-[#F2F2F2] hover:text-[#1F1F1F]`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="size-[18px]"
              >
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              Continue with Google
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={busy !== null}
              onClick={() => void signIn("lovable")}
              className={`${providerBtn} border-[#747775] bg-[#FFFFFF] text-[#1F1F1F] hover:bg-[#F2F2F2] hover:text-[#1F1F1F]`}
            >
              <LovableMark className="size-[18px]" />
              Continue with Lovable
            </Button>
          </div>
          <form
            className="mt-8 space-y-3"
            onSubmit={async (e) => {
              e.preventDefault();
              setEmailBusy(true);
              setError(null);
              try {
                const r = await supabase.auth.signInWithPassword({ email: email.trim(), password });
                if (r.error) throw r.error;
                await navigate({ to: "/admin", replace: true });
              } catch {
                setError("Email sign-in failed. Use the original provider or reset your password.");
              } finally {
                setEmailBusy(false);
              }
            }}
          >
            <label className="block text-sm">
              Email
              <input
                required
                type="email"
                autoComplete="email"
                className="mt-1 block w-full border p-3"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="block text-sm">
              Password
              <input
                required
                type="password"
                autoComplete="current-password"
                className="mt-1 block w-full border p-3"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <Button disabled={emailBusy} className="w-full" type="submit">
              Sign in with email
            </Button>
            <button
              type="button"
              className="text-sm underline"
              disabled={emailBusy}
              onClick={async () => {
                if (!email.trim()) {
                  setError("Enter your account email first.");
                  return;
                }
                setEmailBusy(true);
                setError(null);
                try {
                  await supabase.auth.resetPasswordForEmail(email.trim(), {
                    redirectTo: window.location.origin + "/auth",
                  });
                  setNotice(
                    "If the account supports email recovery, a recovery link will be sent. Open Admin & Security to set the password.",
                  );
                } finally {
                  setEmailBusy(false);
                }
              }}
            >
              Reset password
            </button>
          </form>
          {notice && (
            <p role="status" className="mt-4 text-sm">
              {notice}
            </p>
          )}
          {error ? (
            <p role="alert" className="mt-5 text-sm text-destructive">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
