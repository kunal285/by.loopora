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
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!isFirebaseClientConfigured() || !auth) {
      setError(
        "Firebase Web SDK environment variables are not configured yet."
      );
      return;
    }

    setLoading(true);
    try {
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

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Invalid email or password, or account is not authorized.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-8 space-y-6">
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="admin-email"
            label="Studio Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="studio@byloopora.com"
          />
          <Input
            id="admin-password"
            label="Password"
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
