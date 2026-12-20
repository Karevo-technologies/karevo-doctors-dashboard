"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronDown, Eye, EyeOff } from "lucide-react";
import { AUTH_INPUT, AUTH_LABEL, AUTH_SUBMIT, AuthSplit } from "@/components/auth/AuthSplit";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, ORG_KIND_LABEL, type OrgAuthResponse, type OrgKind } from "@/lib/api";

const CHECKLIST = [
  "Register in a few minutes, whenever it suits you",
  "Upload your documents and we check them",
  "Invite your team once you're verified",
];

const STEPS = ["organisation", "you", "code", "password"] as const;
type Step = (typeof STEPS)[number];

const STEP_TEXT: Record<Step, { title: string; help: string }> = {
  organisation: { title: "Register your organisation", help: "Use the details on your registration documents." },
  you: { title: "About you", help: "You'll manage your organisation's account. You can invite your team later." },
  code: { title: "Check your email", help: "" },
  password: { title: "Choose a password", help: "You'll use it with your work email to sign in." },
};

const RESEND_SECONDS = 60;

function errorText(e: unknown) {
  return e instanceof ApiError ? e.display : "Something went wrong. Please try again.";
}

export default function RegisterOrganisationPage() {
  const { startSession } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState<Step>("organisation");
  const [form, setForm] = useState({ orgName: "", kind: "" as OrgKind | "", cacNumber: "", phone: "", name: "", email: "", password: "" });
  const [code, setCode] = useState("");
  const [signupToken, setSignupToken] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const goTo = (next: Step) => {
    setError("");
    setStep(next);
  };

  const email = form.email.trim();

  const sendCode = async () => {
    await api<void>("/org/auth/register/start", { method: "POST", body: { email }, noRetry: true });
    setCode("");
    setResendIn(RESEND_SECONDS);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (step === "organisation") {
      if (form.orgName.trim().length < 2) return setError("Enter your organisation's name.");
      if (!form.kind) return setError("Choose the type of organisation.");
      if (!/^\+?[0-9 ()-]{7,20}$/.test(form.phone.trim())) return setError("Enter a valid phone number.");
      return goTo("you");
    }
    if (step === "you" && form.name.trim().length < 2) return setError("Enter your full name.");
    if (step === "code" && !/^\d{6}$/.test(code)) return setError("Enter the 6-digit code from the email.");
    if (step === "password" && form.password.length < 8) return setError("Your password needs at least 8 characters.");

    setLoading(true);
    try {
      if (step === "you") {
        await sendCode();
        goTo("code");
      } else if (step === "code") {
        const res = await api<{ signupToken: string }>("/org/auth/register/verify", {
          method: "POST",
          body: { email, code },
          noRetry: true,
        });
        setSignupToken(res.signupToken);
        goTo("password");
      } else {
        const res = await api<OrgAuthResponse>("/org/auth/register", {
          method: "POST",
          body: {
            signupToken,
            email,
            password: form.password,
            name: form.name.trim(),
            orgName: form.orgName.trim(),
            kind: form.kind,
            phone: form.phone.trim(),
            cacNumber: form.cacNumber.trim() || undefined,
          },
          noRetry: true,
        });
        startSession(res);
        router.replace("/dashboards/organization");
        return; // keep the button busy until the dashboard opens
      }
    } catch (err) {
      // An expired email confirmation can only be fixed by confirming the email again.
      if (err instanceof ApiError && err.fields?.signupToken) setStep("you");
      setError(errorText(err));
    }
    setLoading(false);
  };

  const resend = async () => {
    setError("");
    try {
      await sendCode();
    } catch (err) {
      setError(errorText(err));
    }
  };

  const index = STEPS.indexOf(step);
  // Once the email is confirmed there's nothing behind the password step to go back to.
  const back: Step | null = step === "you" ? "organisation" : step === "code" ? "you" : null;

  return (
    <AuthSplit
      heading={
        <>
          Bring your organisation
          <br />
          to Karevo.
        </>
      }
      checklist={CHECKLIST}
    >
      <div className="mb-8">
        <div className="mb-5 flex h-5 items-center justify-between">
          {back ? (
            <button
              type="button"
              onClick={() => goTo(back)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-[#686580] hover:text-[#15122b]"
            >
              <ArrowLeft size={15} /> Back
            </button>
          ) : (
            <span />
          )}
          <span className="text-[13px] text-[#686580]">
            Step {index + 1} of {STEPS.length}
          </span>
        </div>
        <h1 className="mb-2 text-3xl font-semibold leading-tight tracking-tight text-[#15122b]">{STEP_TEXT[step].title}</h1>
        <p className="text-[15px] leading-relaxed text-[#686580]">
          {step === "code" ? (
            <>
              We sent a 6-digit code to <strong className="break-all font-medium text-[#15122b]">{email}</strong>. It can take
              a minute, so check spam too.
            </>
          ) : (
            STEP_TEXT[step].help
          )}
        </p>
      </div>

      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        {step === "organisation" && (
          <>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="orgName" className={AUTH_LABEL}>
                Organisation name
              </label>
              <input
                id="orgName"
                autoComplete="organization"
                placeholder="e.g. Reddington Hospital, Lagos"
                maxLength={150}
                value={form.orgName}
                onChange={set("orgName")}
                className={AUTH_INPUT}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="kind" className={AUTH_LABEL}>
                Type of organisation
              </label>
              <div className="relative">
                <select
                  id="kind"
                  value={form.kind}
                  onChange={set("kind")}
                  className={`${AUTH_INPUT} appearance-none pr-12 ${form.kind ? "" : "text-[#a29fb8]"}`}
                >
                  <option value="" disabled>
                    Choose one
                  </option>
                  {(Object.keys(ORG_KIND_LABEL) as OrgKind[]).map((k) => (
                    <option key={k} value={k} className="text-[#15122b]">
                      {ORG_KIND_LABEL[k]}
                    </option>
                  ))}
                </select>
                <ChevronDown size={17} aria-hidden className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-[#686580]" />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="phone" className={AUTH_LABEL}>
                Organisation phone
              </label>
              <input
                id="phone"
                type="tel"
                autoComplete="tel"
                placeholder="+234…"
                value={form.phone}
                onChange={set("phone")}
                className={AUTH_INPUT}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="cacNumber" className={AUTH_LABEL}>
                CAC number <span className="font-normal text-[#686580]">(leave blank if you&apos;re a public institution)</span>
              </label>
              <input
                id="cacNumber"
                placeholder="RC-123456"
                maxLength={50}
                value={form.cacNumber}
                onChange={set("cacNumber")}
                className={AUTH_INPUT}
              />
            </div>
          </>
        )}

        {step === "you" && (
          <>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="name" className={AUTH_LABEL}>
                Your full name
              </label>
              <input
                id="name"
                autoFocus
                autoComplete="name"
                placeholder="As it appears on your ID"
                maxLength={100}
                value={form.name}
                onChange={set("name")}
                className={AUTH_INPUT}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className={AUTH_LABEL}>
                Work email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@organisation.com"
                value={form.email}
                onChange={set("email")}
                className={AUTH_INPUT}
              />
            </div>
          </>
        )}

        {step === "code" && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="code" className={AUTH_LABEL}>
              6-digit code
            </label>
            <input
              id="code"
              autoFocus
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000000"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className={`${AUTH_INPUT} text-center text-xl tracking-[0.4em]`}
            />
            <button
              type="button"
              onClick={resend}
              disabled={resendIn > 0}
              className="mt-2 cursor-pointer self-start text-[13px] font-medium text-[#3b00c5] disabled:cursor-not-allowed disabled:text-[#686580]"
            >
              {resendIn > 0 ? `Send a new code in ${resendIn}s` : "Send a new code"}
            </button>
          </div>
        )}

        {step === "password" && (
          <div className="flex flex-col gap-1.5">
            {/* Lets password managers save the right username. */}
            <input type="email" autoComplete="username" value={email} readOnly hidden />
            <label htmlFor="password" className={AUTH_LABEL}>
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                autoFocus
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                maxLength={128}
                value={form.password}
                onChange={set("password")}
                className={`${AUTH_INPUT} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-[#686580] hover:text-[#15122b]"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>
        )}

        {error && (
          <p role="alert" className="text-[13px] text-red-600">
            {error}
          </p>
        )}

        <button type="submit" disabled={loading} className={AUTH_SUBMIT}>
          {loading ? "Please wait..." : step === "password" ? "Create account" : step === "you" ? "Send me a code" : "Continue"}
          {!loading && <ArrowRight size={16} className="transition-transform duration-500 group-hover:translate-x-1" />}
        </button>
      </form>

      {index < 2 && (
        <p className="mt-8 text-center text-[14px] text-[#686580]">
          Already have an account?{" "}
          <Link href="/auth/login" className="font-semibold text-[#3b00c5] hover:underline">
            Sign in
          </Link>
        </p>
      )}
    </AuthSplit>
  );
}
