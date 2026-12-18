"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Check, ShieldCheck } from "lucide-react";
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
    <div className="flex min-h-screen">
      {/* Brand panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-[#4338ca] px-16 py-14 text-white lg:flex">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:radial-gradient(circle,rgba(255,255,255,0.8)_1.5px,transparent_1.5px)] [background-size:26px_26px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-40 -top-40 h-[26rem] w-[26rem] rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-48 -left-32 h-80 w-80 rounded-full border border-white/10"
        />

        <div className="relative flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white">
            <Image src="/karevo-mark.png" alt="" width={18} height={18} />
          </span>
          <span className="text-lg font-semibold tracking-tight">Karevo</span>
        </div>

        <div className="relative">
          <h2 className="mb-8 text-4xl font-semibold leading-[1.15] tracking-tight">
            Patient records,
            <br />
            run the secure way.
          </h2>
          <ul className="flex flex-col gap-4">
            {CHECKLIST.map((item) => (
              <li key={item} className="flex items-center gap-3 text-[15px] text-white/90">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15">
                  <Check size={13} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center gap-2 text-[13px] text-white/70">
          <ShieldCheck size={16} />
          Bank-grade encryption. Verified organisations only.
        </div>
      </div>

      {/* Form panel */}
      <div className="flex w-full flex-col items-center justify-center bg-[#faf9f6] px-4 py-16 lg:w-1/2">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h1 className="mb-2 text-3xl font-semibold leading-tight tracking-tight text-[#1b2520]">
              Welcome back
            </h1>
            <p className="text-[15px] leading-relaxed text-[#7a847f]">
              Sign in to K-ID to manage your organisation&apos;s records.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-[13px] font-medium text-[#1b2520]">
                Email address
              </label>
              <div className="relative">
                <Mail
                  size={17}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7a847f]"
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
                  className="h-[52px] w-full rounded-full border border-[#e6f2ec] bg-white pl-11 pr-4 text-[15px] text-[#1b2520] outline-none transition-colors duration-300 placeholder:text-[#a8b0ab] focus:border-[#4338ca]"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-[13px] font-medium text-[#1b2520]">
                  Password
                </label>
                <span
                  className="cursor-not-allowed text-[13px] font-medium text-[#4338ca]/50"
                  title="Contact your organisation admin to reset your password"
                >
                  Forgot password?
                </span>
              </div>
              <div className="relative">
                <Lock
                  size={17}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7a847f]"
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
                  className="h-[52px] w-full rounded-full border border-[#e6f2ec] bg-white pl-11 pr-11 text-[15px] text-[#1b2520] outline-none transition-colors duration-300 placeholder:text-[#a8b0ab] focus:border-[#4338ca]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-[#7a847f] transition-colors duration-300 hover:text-[#1b2520]"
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
              className="group mt-1 inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#4338ca] text-[15px] font-semibold text-white transition-colors duration-300 hover:bg-[#372fa8] disabled:cursor-not-allowed disabled:opacity-70"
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

          <p className="mt-8 text-center text-[14px] text-[#7a847f]">
            New to Karevo?{" "}
            <span
              className="cursor-not-allowed font-semibold text-[#4338ca]/50"
              title="Organisation accounts are created by invite only"
            >
              Create an account
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
