import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, LockKeyhole, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminRequest, sessionOptions, type Admin } from "@/lib/admin-api";
export const Route = createFileRoute("/auth")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin Login — Jaffar Raza" },
      { name: "description", content: "Private portfolio administration sign-in for Jaffar Raza." },
      { property: "og:title", content: "Admin Login — Jaffar Raza" },
      { property: "og:description", content: "Private portfolio administration sign-in." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  beforeLoad: async ({ context }) => {
    let admin: Admin | null = null;
    try {
      admin = (await context.queryClient.fetchQuery(sessionOptions)).admin;
    } catch {
      /* Not deployed: show the unavailable state. */
    }
    if (admin) throw redirect({ to: "/admin" });
  },
  component: Auth,
});
function Auth() {
  const navigate = useNavigate();
  const { queryClient } = Route.useRouteContext();
  const status = useQuery({
    queryKey: ["admin-status"],
    queryFn: () => adminRequest<{ connected: boolean }>("/status"),
    retry: false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(e.currentTarget);
    try {
      const result = await adminRequest<{ admin: Admin }>("/login", {
        method: "POST",
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
      });
      queryClient.setQueryData(sessionOptions.queryKey, result);
      await navigate({ to: "/admin", replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="admin-auth">
      <Button asChild variant="ghost" className="admin-back">
        <Link to="/">
          <ArrowLeft /> Portfolio
        </Link>
      </Button>
      <div className="admin-login">
        <LockKeyhole className="admin-lock" />
        <p className="section-eyebrow">Jaffar Raza / Private access</p>
        <h1>Admin login</h1>
        <form onSubmit={login} className="admin-login-form">
          <label className="admin-field">
            <span>Email address</span>
            <Input name="email" type="email" autoComplete="username" required maxLength={254} />
          </label>
          <label className="admin-field">
            <span>Password</span>
            <Input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              maxLength={256}
            />
          </label>
          {status.isError && (
            <p role="status" className="admin-notice">
              Admin login is not connected yet. Railway setup must be completed before signing in.
            </p>
          )}
          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}
          <Button type="submit" disabled={busy || !status.data?.connected}>
            {busy || status.isPending ? <Loader2 className="animate-spin" /> : <ArrowRight />} Sign
            in
          </Button>
        </form>
      </div>
    </main>
  );
}
