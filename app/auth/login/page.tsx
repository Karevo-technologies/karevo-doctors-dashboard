"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { AuthSplit } from "@/components/auth/AuthSplit";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";

const CHECKLIST = [
  "Verify patient identity in seconds",
  "Record requests only move after patient approval",
  "Every access logged with a full audit trail",
];

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      setError("Email and password are both required.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      await login(email.trim(), password);
      router.replace("/dashboards/organization");
    } catch (err) {
      setError(
        err instanceof ApiError && err.status !== 401
          ? err.display
          : "We couldn't sign you in with that email and password.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplit
      heading={
        <>
          Patient records,
          <br />
          run the secure way.
        </>
      }
      checklist={CHECKLIST}
    >
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-semibold leading-tight tracking-tight text-[#15122b]">
          Welcome back
        </h1>
        <p className="text-[15px] leading-relaxed text-[#686580]">
          Sign in to K-ID to manage your organisation&apos;s records.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-[13px] font-medium text-[#15122b]">
            Email address
          </label>
          <div className="relative">
            <Mail
              size={17}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#686580]"
            />
            <input
              id="email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@organisation.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-[52px] w-full rounded-full border border-[#e9e7f0] bg-white pl-11 pr-4 text-[15px] text-[#15122b] outline-none transition-colors duration-300 placeholder:text-[#a29fb8] focus:border-[#3b00c5]"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="text-[13px] font-medium text-[#15122b]">
              Password
            </label>
            <span
              className="cursor-not-allowed text-[13px] font-medium text-[#3b00c5]/50"
              title="Contact your organisation admin to reset your password"
            >
              Forgot password?
            </span>
          </div>
          <div className="relative">
            <Lock
              size={17}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#686580]"
            />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-[52px] w-full rounded-full border border-[#e9e7f0] bg-white pl-11 pr-11 text-[15px] text-[#15122b] outline-none transition-colors duration-300 placeholder:text-[#a29fb8] focus:border-[#3b00c5]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-[#686580] transition-colors duration-300 hover:text-[#15122b]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        {error && <p className="text-[13px] text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="group mt-1 inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#3b00c5] text-[15px] font-semibold text-white transition-colors duration-300 hover:bg-[#3200a6] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? "Signing in..." : "Sign in"}
          {!loading && (
            <ArrowRight
              size={16}
              className="transition-transform duration-500 group-hover:translate-x-1"
            />
          )}
        </button>
      </form>

      <p className="mt-8 text-center text-[14px] text-[#686580]">
        New to Karevo?{" "}
        <Link href="/auth/register" className="font-semibold text-[#3b00c5] hover:underline">
          Register your organisation
        </Link>
      </p>
    </AuthSplit>
  );
}
