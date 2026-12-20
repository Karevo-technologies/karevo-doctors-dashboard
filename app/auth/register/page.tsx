"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { AuthActions, AuthShell, AuthTitle, FieldError, FieldLabel } from "@/components/auth/AuthShell";
import { CodeInput, newPasswordProblem, NewPasswordFields, OpenEmailLink, ResendButton } from "@/components/auth/AuthInputs";
import { Button } from "@/components/common/Button";
import { ConfirmedArt, MailArt } from "@/components/common/illustrations";
import { BackButton } from "@/components/common/kit";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, ORG_KIND_LABEL, type OrgAuthResponse, type OrgKind } from "@/lib/api";
import { cn } from "@/lib/utils";

/*
 * Organisation sign-up, one question per screen like the users app. The account
 * starts as pending: staff then upload documents and Karevo approves them (D-36).
 *
 * POST /org/auth/register/start emails a code, /verify swaps the right code for a
 * one-time signupToken, and /org/auth/register needs that token.
 */

const STEPS = ["organisation", "contact", "you", "code", "password"] as const;
type Step = (typeof STEPS)[number];

const PROMISE = {
  title: "Bring your organisation to Karevo.",
  points: [
    "Register in a few minutes, whenever it suits you",
    "Upload your documents and we check them",
    "Invite your team once you're verified",
  ],
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function errorText(e: unknown) {
  return e instanceof ApiError ? e.display : "Something went wrong. Please try again.";
}

export default function RegisterOrganisationPage() {
  const { startSession } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState<Step>("organisation");
  const [form, setForm] = useState({ orgName: "", kind: "" as OrgKind | "", cacNumber: "", phone: "", name: "", email: "" });
  const [code, setCode] = useState("");
  // The address the code proved, and the token for it: changing the email means confirming again.
  const [verified, setVerified] = useState<{ email: string; signupToken: string } | null>(null);
  // Right after the code is accepted, a short "email confirmed" screen before the password.
  const [justConfirmed, setJustConfirmed] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const index = STEPS.indexOf(step);
  const email = form.email.trim().toLowerCase();

  const set = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const goTo = (next: Step) => {
    setError("");
    setStep(next);
  };

  const goBack = () => {
    if (index === 0) return router.push("/auth/login");
    goTo(step === "password" ? "you" : STEPS[index - 1]); // the code is done; back to the address it proved
  };

  /** Emails a code to the address. True when it went out. */
  const sendCode = async () => {
    setError("");
    try {
      await api<void>("/org/auth/register/start", { method: "POST", body: { email }, noRetry: true });
      return true;
    } catch (err) {
      setError(errorText(err));
      return false;
    }
  };

  const verifyCode = async (value: string) => {
    if (value.length !== 6) return setError("Enter the 6-digit code from the email.");
    setLoading(true);
    setError("");
    try {
      const { signupToken } = await api<{ signupToken: string }>("/org/auth/register/verify", {
        method: "POST",
        body: { email, code: value },
        noRetry: true,
      });
      setVerified({ email, signupToken });
      setCode("");
      goTo("password");
      setJustConfirmed(true);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  };

  const createAccount = async () => {
    const problem = newPasswordProblem(password, confirm);
    if (problem) return setError(problem);
    if (verified?.email !== email) return goTo("you");
    setLoading(true);
    try {
      const res = await api<OrgAuthResponse>("/org/auth/register", {
        method: "POST",
        body: {
          signupToken: verified.signupToken,
          email,
          password,
          name: form.name.trim(),
          orgName: form.orgName.trim(),
          kind: form.kind,
          phone: form.phone.trim(),
          cacNumber: form.cacNumber.trim() || undefined,
        },
        noRetry: true,
      });
      startSession(res);
      router.replace("/dashboards/organization"); // the button stays busy until the dashboard opens
    } catch (err) {
      // An expired email confirmation can only be fixed by confirming the email again.
      if (err instanceof ApiError && err.fields?.signupToken) {
        setVerified(null);
        setStep("you");
      }
      setError(errorText(err));
      setLoading(false);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (step === "organisation") {
      if (form.orgName.trim().length < 2) return setError("Enter your organisation's name.");
      if (!form.kind) return setError("Choose the type of organisation.");
      return goTo("contact");
    }
    if (step === "contact") {
      if (!/^\+?[0-9 ()-]{7,20}$/.test(form.phone.trim())) return setError("Enter a valid phone number.");
      return goTo("you");
    }
    if (step === "you") {
      if (form.name.trim().length < 2) return setError("Enter your full name.");
      if (!EMAIL_RE.test(email)) return setError("Enter a valid email address.");
      if (verified?.email === email) return goTo("password");
      setLoading(true);
      const sent = await sendCode();
      setLoading(false);
      if (sent) {
        setCode("");
        goTo("code");
      }
      return;
    }
    return step === "code" ? verifyCode(code) : createAccount();
  };

  if (justConfirmed) {
    return (
      <AuthShell art={{ large: true, image: <ConfirmedArt />, title: "Nearly there", text: "Next, a password that only you know. Then you can upload your documents." }}>
        <AuthTitle title="Email confirmed" reason={`${email} is yours. Now let's protect your organisation's account with a password.`} />
        <AuthActions>
          <Button size="lg" autoFocus onClick={() => setJustConfirmed(false)}>
            Continue
          </Button>
        </AuthActions>
      </AuthShell>
    );
  }

  const copy: Record<Step, { title: string; reason: string }> = {
    organisation: { title: "Register your organisation", reason: "Use the name on your registration documents." },
    contact: { title: "How do we reach you?", reason: "We'll use these when we check your organisation." },
    you: { title: "About you", reason: "You'll manage your organisation's account. You can invite your team later." },
    code: { title: "Check your email", reason: `We've sent an email to ${email}. Enter the 6-digit code from it to confirm the address is yours.` },
    password: { title: "Create a password", reason: "At least 8 characters. A mix of letters, numbers and symbols is strongest." },
  };

  const button: Record<Step, string> = {
    organisation: "Continue",
    contact: "Continue",
    you: loading ? "Sending the code…" : "Continue",
    code: loading ? "Checking…" : "Confirm",
    password: loading ? "Creating your account…" : "Create account",
  };

  return (
    <AuthShell
      promise={PROMISE}
      art={
        step === "code"
          ? { image: <MailArt />, title: "Keep your code to yourself", text: "Only type it on Karevo. We'll never call or message you to ask for it." }
          : undefined
      }
    >
      <div className="mb-8 flex items-center gap-4 short:mb-5">
        <BackButton onClick={goBack} label={index === 0 ? "Back to sign in" : "Previous question"} />
        <div
          className="flex flex-1 gap-1.5"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          aria-valuenow={index + 1}
          aria-label="Sign-up progress"
        >
          {STEPS.map((s, i) => (
            <span key={s} className={cn("h-1.5 flex-1 rounded-full transition-colors", i <= index ? "bg-brand-600 dark:bg-brand-400" : "bg-cloud")} />
          ))}
        </div>
        <span className="text-13 text-ink-soft tabular-nums">
          {index + 1} of {STEPS.length}
        </span>
      </div>

      <AuthTitle title={copy[step].title} reason={copy[step].reason} />

      <form onSubmit={submit} noValidate className="flex flex-1 flex-col">
        <div className="space-y-5 short:space-y-3">
          {step === "organisation" && (
            <>
              <div>
                <FieldLabel htmlFor="orgName">Organisation name</FieldLabel>
                <Input
                  id="orgName"
                  autoFocus
                  autoComplete="organization"
                  placeholder="e.g. Sunrise Hospital, Lagos"
                  maxLength={150}
                  value={form.orgName}
                  onChange={set("orgName")}
                />
              </div>
              <div>
                <FieldLabel htmlFor="kind">Type of organisation</FieldLabel>
                <div className="relative">
                  <select
                    id="kind"
                    value={form.kind}
                    onChange={set("kind")}
                    className={cn(
                      "h-12 w-full appearance-none rounded-2xl border-[1.5px] border-transparent bg-muted pr-12 pl-4 text-16 outline-none focus-visible:border-ink-soft/60 sm:text-15",
                      form.kind ? "text-ink" : "text-ink-soft/70",
                    )}
                  >
                    <option value="" disabled>
                      Choose one
                    </option>
                    {(Object.keys(ORG_KIND_LABEL) as OrgKind[]).map((k) => (
                      <option key={k} value={k} className="bg-card text-ink">
                        {ORG_KIND_LABEL[k]}
                      </option>
                    ))}
                  </select>
                  <HugeiconsIcon icon={ArrowDown01Icon} size={18} aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink-soft" />
                </div>
              </div>
            </>
          )}

          {step === "contact" && (
            <>
              <div>
                <FieldLabel htmlFor="phone">Organisation phone</FieldLabel>
                <Input id="phone" type="tel" autoFocus autoComplete="tel" placeholder="+234…" value={form.phone} onChange={set("phone")} />
              </div>
              <div>
                <FieldLabel htmlFor="cacNumber">CAC number (optional)</FieldLabel>
                <Input id="cacNumber" placeholder="RC-123456" maxLength={50} value={form.cacNumber} onChange={set("cacNumber")} />
                <p className="mt-2 text-13 text-ink-soft">Leave it blank if you&apos;re a public institution.</p>
              </div>
            </>
          )}

          {step === "you" && (
            <>
              <div>
                <FieldLabel htmlFor="name">Your full name</FieldLabel>
                <Input id="name" autoFocus autoComplete="name" placeholder="As it appears on your ID" maxLength={100} value={form.name} onChange={set("name")} disabled={loading} />
              </div>
              <div>
                <FieldLabel htmlFor="email">Work email</FieldLabel>
                <Input id="email" type="email" autoComplete="email" placeholder="you@organisation.com" value={form.email} onChange={set("email")} disabled={loading} />
              </div>
            </>
          )}

          {step === "code" && (
            <div>
              <FieldLabel htmlFor="code">6-digit code</FieldLabel>
              <CodeInput id="code" value={code} onChange={setCode} onComplete={verifyCode} disabled={loading} invalid={Boolean(error)} />
            </div>
          )}

          {step === "password" && (
            <>
              {/* Lets password managers save the right username. */}
              <input type="email" autoComplete="username" value={email} readOnly hidden />
              <NewPasswordFields password={password} confirm={confirm} onPasswordChange={setPassword} onConfirmChange={setConfirm} invalid={Boolean(error)} autoFocus />
            </>
          )}
        </div>

        <FieldError>{error}</FieldError>

        {step === "code" && (
          <>
            <p className="mt-4 text-14 leading-relaxed text-ink-soft">Can&apos;t find the email? Check your spam folder.</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <ResendButton onResend={sendCode} />
              <button type="button" onClick={() => goTo("you")} className="text-14 font-semibold text-brand-700 dark:text-brand-300">
                Change email
              </button>
            </div>
          </>
        )}

        <AuthActions>
          <Button type="submit" size="lg" loading={loading}>
            {button[step]}
          </Button>
          {step === "code" && <OpenEmailLink email={email} />}
        </AuthActions>
      </form>
    </AuthShell>
  );
}
