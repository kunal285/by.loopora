"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, isFirebaseClientConfigured } from "@/lib/firebase-client";
import { Input } from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import BrandLogo from "@/components/ui/BrandLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState("password"); // "password" | "firebase"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "password") {
        const res = await fetch("/api/auth/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Sign-in failed.");
          return;
        }
        router.push("/admin/orders");
        router.refresh();
        return;
      }

      if (!isFirebaseClientConfigured() || !auth) {
        setError(
          "Firebase Web SDK environment variables are not configured yet."
        );
        return;
      }

      const cred = await signInWithEmailAndPassword(auth, email, password);
      const idToken = await cred.user.getIdToken();

      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign-in failed.");
        return;
      }

      router.push("/admin/orders");
      router.refresh();
    } catch {
      setError("Invalid credentials, or account is not authorized.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-line bg-surface p-8">
        <div className="flex flex-col items-center space-y-2 text-center">
          <BrandLogo
            variant="stacked"
            size="xl"
            tone="dark"
            href={null}
            subtext="@by.loopora"
          />
          <p className="pt-1 text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
            Studio Admin Sign-In
          </p>
        </div>

        <div className="flex rounded-full border border-line bg-cream p-1 text-[12px] font-medium">
          <button
            type="button"
            onClick={() => {
              setMode("password");
              setError("");
            }}
            className={[
              "flex-1 rounded-full py-1.5 transition-colors cursor-pointer",
              mode === "password"
                ? "bg-espresso text-cream"
                : "text-muted hover:text-espresso",
            ].join(" ")}
          >
            Admin Password
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("firebase");
              setError("");
            }}
            className={[
              "flex-1 rounded-full py-1.5 transition-colors cursor-pointer",
              mode === "firebase"
                ? "bg-espresso text-cream"
                : "text-muted hover:text-espresso",
            ].join(" ")}
          >
            Firebase Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "firebase" && (
            <Input
              id="admin-email"
              label="Studio Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="studio@byloopora.com"
            />
          )}
          <Input
            id="admin-password"
            label={mode === "password" ? "Admin Password" : "Password"}
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />

          {error && <p className="text-[13px] text-terracotta-dark">{error}</p>}

          <Button
            type="submit"
            disabled={loading}
            variant="primary"
            className="w-full"
          >
            {loading ? "Signing in..." : "Sign In to Studio"}
          </Button>
        </form>

        <div className="text-center">
          <Link
            href="/"
            className="text-[13px] text-muted underline underline-offset-4 hover:text-espresso"
          >
            Return to storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
