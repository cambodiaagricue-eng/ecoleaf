"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useLanguage } from "@/components/LanguageProvider";

// ─── Types ───────────────────────────────────────────────────────────────────

type Mode = "login" | "register" | "forgot";
type RegisterStep = "number" | "otp" | "profile";
type ResetStep = "number" | "otp" | "password";

// ─── Shared styles ────────────────────────────────────────────────────────────

const fieldClass =
  "w-full rounded-xl border border-border bg-white px-4 py-3.5 font-body text-sm text-foreground outline-none transition focus:border-gold placeholder:text-muted-foreground/70";

const primaryBtn =
  "inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[linear-gradient(135deg,#f2b23b_0%,#e28300_100%)] px-6 py-3.5 font-body text-xs uppercase tracking-[0.2em] text-accent-foreground transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70";

// ─── Step indicator ───────────────────────────────────────────────────────────

function StepDots({
  total,
  current,
}: {
  total: number;
  current: number;
}) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className={`h-1.5 rounded-full transition-all duration-300 ${
            i < current
              ? "w-6 bg-gold"
              : i === current
                ? "w-4 bg-gold/60"
                : "w-1.5 bg-border"
          }`}
        />
      ))}
    </div>
  );
}

// ─── Trust points (left column) ───────────────────────────────────────────────

const TRUST_POINTS = [
  {
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden>
        <path
          fillRule="evenodd"
          d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z"
          clipRule="evenodd"
        />
      </svg>
    ),
    title: "Telegram Gateway Verification",
    desc: "Your identity is verified via Telegram's official gateway — no SMS, no third-party handlers.",
  },
  {
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden>
        <path
          fillRule="evenodd"
          d="M2.5 4A1.5 1.5 0 0 0 1 5.5v3h18v-3A1.5 1.5 0 0 0 17.5 4h-15ZM19 10H1v4.5A1.5 1.5 0 0 0 2.5 16h15a1.5 1.5 0 0 0 1.5-1.5V10Zm-6 3a1 1 0 1 1 0-2h2a1 1 0 1 1 0 2h-2Z"
          clipRule="evenodd"
        />
      </svg>
    ),
    title: "PPCBank KHQR Payments",
    desc: "Fund your investment through Cambodia's leading digital payment infrastructure.",
  },
  {
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden>
        <path d="M10 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 8a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM1.49 15.326a.78.78 0 0 1-.358-.442 3 3 0 0 1 4.308-3.516 6.484 6.484 0 0 0-1.905 3.959c-.023.222-.014.442.025.654a4.97 4.97 0 0 1-2.07-.655ZM16.44 15.98a4.97 4.97 0 0 0 2.07-.654.78.78 0 0 0 .357-.442 3 3 0 0 0-4.308-3.517 6.484 6.484 0 0 1 1.907 3.96 2.32 2.32 0 0 1-.026.654ZM18 8a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM5.304 16.19a.844.844 0 0 1-.277-.71 5 5 0 0 1 9.947 0 .843.843 0 0 1-.277.71A6.975 6.975 0 0 1 10 18a6.974 6.974 0 0 1-4.696-1.81Z" />
      </svg>
    ),
    title: "Verified Investor Access Only",
    desc: "All dashboards, reports, and payment links are restricted to verified registered investors.",
  },
];

// ─── Main component ───────────────────────────────────────────────────────────

export default function InvestorAuthGate() {
  const { t } = useLanguage();
  const [mode, setMode] = useState<Mode>("login");
  const [registerStep, setRegisterStep] = useState<RegisterStep>("number");
  const [resetStep, setResetStep] = useState<ResetStep>("number");
  const [telegramNumber, setTelegramNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [profile, setProfile] = useState({ name: "", email: "", dob: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const resetMessages = () => {
    setError("");
    setNotice("");
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    resetMessages();
    setOtp("");
    setPassword("");
    setNewPassword("");
    setShowPassword(false);
    if (next !== "register") setRegisterStep("number");
    if (next !== "forgot") setResetStep("number");
  };

  const requestOtp = async (purpose: "register" | "reset") => {
    setLoading(true);
    resetMessages();
    try {
      const res = await fetch("/api/investor-auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ telegramNumber, purpose }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to send verification code.");
        return;
      }
      setOtp("");
      setNotice("Verification code sent through Telegram Gateway.");
      if (purpose === "register") setRegisterStep("otp");
      else setResetStep("otp");
    } catch {
      setError("Unable to send verification code.");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (purpose: "register" | "reset") => {
    setLoading(true);
    resetMessages();
    try {
      const res = await fetch("/api/investor-auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ telegramNumber, otp, purpose }),
      });
      const data = (await res.json()) as {
        error?: string;
        registrationComplete?: boolean;
      };
      if (!res.ok) {
        setError(data.error || "Unable to verify code.");
        return;
      }
      setOtp("");
      if (purpose === "register") {
        if (data.registrationComplete) {
          setMode("login");
          setNotice("Phone verified. This account already exists — please sign in.");
        } else {
          setRegisterStep("profile");
          setNotice("Phone verified. Complete your investor profile.");
        }
      } else {
        setResetStep("password");
        setNotice("Code verified. Create your new password.");
      }
    } catch {
      setError("Unable to verify code.");
    } finally {
      setLoading(false);
    }
  };

  const completeRegistration = async () => {
    setLoading(true);
    resetMessages();
    try {
      const res = await fetch("/api/investor-auth/complete-registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ telegramNumber, ...profile, password: newPassword }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to complete registration.");
        return;
      }
      const loginResult = await signIn("credentials", {
        telegramNumber,
        password: newPassword,
        redirect: false,
      });
      if (loginResult?.ok) {
        window.location.href = "/investor-update";
        return;
      }
      setMode("login");
      setNotice("Registration complete. Please sign in.");
    } catch {
      setError("Unable to complete registration.");
    } finally {
      setLoading(false);
    }
  };

  const login = async () => {
    setLoading(true);
    resetMessages();
    const result = await signIn("credentials", {
      telegramNumber,
      password,
      redirect: false,
    });
    setLoading(false);
    if (result?.ok) {
      window.location.href = "/investor-update";
      return;
    }
    setError("Invalid credentials or incomplete investor registration.");
  };

  const resetPassword = async () => {
    setLoading(true);
    resetMessages();
    try {
      const res = await fetch("/api/investor-auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ telegramNumber, password: newPassword }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to reset password.");
        return;
      }
      setMode("login");
      setResetStep("number");
      setPassword("");
      setNewPassword("");
      setNotice("Password reset complete. Please sign in.");
    } catch {
      setError("Unable to reset password.");
    } finally {
      setLoading(false);
    }
  };

  // Step count helpers
  const registerStepIndex =
    registerStep === "number" ? 0 : registerStep === "otp" ? 1 : 2;
  const resetStepIndex =
    resetStep === "number" ? 0 : resetStep === "otp" ? 1 : 2;

  return (
    <main className="min-h-screen bg-[#f6f1e8]">
      {/* Header */}
      <div className="border-b border-white/70 bg-white/80 backdrop-blur-md">
        <div className="container mx-auto flex items-center gap-3 px-6 py-4">
          <Link
            href="/"
            className="font-body text-xs uppercase tracking-[0.16em] text-muted-foreground transition hover:text-gold"
          >
            {t("Home")}
          </Link>
          <span className="text-border">/</span>
          <span className="font-body text-xs uppercase tracking-[0.16em] text-foreground">
            {t("Investor Access")}
          </span>
        </div>
      </div>

      <div className="container mx-auto grid min-h-[calc(100vh-57px)] max-w-6xl gap-0 px-6 py-10 lg:grid-cols-[1fr_480px] lg:items-start lg:gap-16 lg:py-16">
        {/* ── Left column: pitch ── */}
        <div className="hidden lg:block">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/10 px-3 py-1.5 font-body text-[0.6rem] uppercase tracking-[0.3em] text-[#c97800]">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            {t("Verified Investors Only")}
          </span>

          <h1 className="mt-6 font-display text-5xl leading-tight text-foreground xl:text-6xl">
            {t("Your gateway to")}
            <br />
            <span className="text-eco-green">{t("Eco Leaf")}</span>
            <br />
            {t("Cambodia")}
          </h1>

          <p className="mt-6 max-w-sm font-body text-sm leading-8 text-muted-foreground">
            {t(
              "Access market intelligence, manage your capital commitments, and download confidential investor materials — all from one secure portal.",
            )}
          </p>

          {/* Trust points */}
          <div className="mt-10 space-y-5">
            {TRUST_POINTS.map((point) => (
              <div key={point.title} className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#173f2b,#0d241a)] text-gold">
                  {point.icon}
                </div>
                <div>
                  <p className="font-body text-sm font-semibold text-foreground">
                    {t(point.title)}
                  </p>
                  <p className="mt-1 font-body text-xs leading-6 text-muted-foreground">
                    {t(point.desc)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Stats row */}
          <div className="mt-10 grid grid-cols-3 gap-4">
            {[
              { value: "14.8%", label: "Target IRR" },
              { value: "0%", label: "Cap Gains Tax" },
              { value: "100%", label: "Foreign Ownership" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-border bg-white p-4 text-center"
              >
                <p className="font-body text-xl font-semibold text-eco-green">
                  {stat.value}
                </p>
                <p className="mt-1 font-body text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">
                  {t(stat.label)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right column: form card ── */}
        <div className="rounded-[2rem] border border-white/55 bg-white/95 p-7 shadow-[0_30px_90px_-40px_rgba(32,51,42,0.22)] md:p-9">
          {/* Mode tabs */}
          <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-muted p-1.5">
            {(["login", "register", "forgot"] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => switchMode(m)}
                className={`rounded-xl px-3 py-2.5 font-body text-[0.68rem] font-semibold uppercase tracking-[0.12em] transition ${
                  mode === m
                    ? "bg-white text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t(m === "forgot" ? "Reset" : m === "login" ? "Sign In" : "Register")}
              </button>
            ))}
          </div>

          {/* Step indicator for multi-step flows */}
          {mode === "register" ? (
            <div className="mt-6 flex items-center justify-between">
              <div>
                <p className="font-body text-xs font-semibold uppercase tracking-[0.18em] text-foreground">
                  {registerStep === "number"
                    ? t("Enter phone number")
                    : registerStep === "otp"
                      ? t("Verify your number")
                      : t("Complete your profile")}
                </p>
                <p className="mt-0.5 font-body text-xs text-muted-foreground">
                  {t("Step")} {registerStepIndex + 1} {t("of")} 3
                </p>
              </div>
              <StepDots total={3} current={registerStepIndex} />
            </div>
          ) : mode === "forgot" ? (
            <div className="mt-6 flex items-center justify-between">
              <div>
                <p className="font-body text-xs font-semibold uppercase tracking-[0.18em] text-foreground">
                  {resetStep === "number"
                    ? t("Enter your phone")
                    : resetStep === "otp"
                      ? t("Verify reset code")
                      : t("Create new password")}
                </p>
                <p className="mt-0.5 font-body text-xs text-muted-foreground">
                  {t("Step")} {resetStepIndex + 1} {t("of")} 3
                </p>
              </div>
              <StepDots total={3} current={resetStepIndex} />
            </div>
          ) : (
            <div className="mt-6">
              <p className="font-body text-xs font-semibold uppercase tracking-[0.18em] text-foreground">
                {t("Sign in to your investor account")}
              </p>
            </div>
          )}

          {/* ── Form fields ── */}
          <div className="mt-6 space-y-4">
            {/* Phone number — always visible */}
            <div>
              <label className="mb-1.5 block font-body text-xs uppercase tracking-[0.14em] text-muted-foreground">
                {t("Telegram Phone")}
              </label>
              <input
                value={telegramNumber}
                onChange={(e) => setTelegramNumber(e.target.value)}
                placeholder="+85512345678"
                type="tel"
                className={fieldClass}
                autoComplete="tel"
              />
              <p className="mt-1 font-body text-[0.65rem] text-muted-foreground">
                {t("Use the number linked to your Telegram account.")}
              </p>
            </div>

            {/* ── Login ── */}
            {mode === "login" ? (
              <>
                <div>
                  <label className="mb-1.5 block font-body text-xs uppercase tracking-[0.14em] text-muted-foreground">
                    {t("Password")}
                  </label>
                  <div className="relative">
                    <input
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      type={showPassword ? "text" : "password"}
                      className={fieldClass + " pr-12"}
                      autoComplete="current-password"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") void login();
                      }}
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <svg viewBox="0 0 16 16" fill="currentColor" className="h-4 w-4" aria-hidden>
                          <path d="M13.359 11.238C15.06 9.72 16 8 16 8s-3-5.5-8-5.5a7.028 7.028 0 0 0-2.79.588l.77.771A5.944 5.944 0 0 1 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13.134 13.134 0 0 1 14.828 8c-.058.087-.122.183-.195.288-.335.48-.83 1.12-1.465 1.755-.165.165-.337.328-.517.486l.708.709Z" />
                          <path d="M11.297 9.176a3.5 3.5 0 0 0-4.474-4.474l.823.823a2.5 2.5 0 0 1 2.829 2.829l.822.822Zm-2.943 1.299.822.822a3.5 3.5 0 0 1-4.474-4.474l.823.823a2.5 2.5 0 0 0 2.829 2.829Z" />
                          <path d="M3.35 5.47c-.18.16-.353.322-.518.487A13.134 13.134 0 0 0 1.172 8l.195.288c.335.48.83 1.12 1.465 1.755C4.121 11.332 5.881 12.5 8 12.5c.716 0 1.39-.133 2.02-.36l.77.772A7.029 7.029 0 0 1 8 13.5C3 13.5 0 8 0 8s.939-1.721 2.641-3.238l.708.709Zm10.296 8.884-12-12 .708-.708 12 12-.708.708Z" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 16 16" fill="currentColor" className="h-4 w-4" aria-hidden>
                          <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8ZM1.173 8a13.133 13.133 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13.133 13.133 0 0 1 14.828 8c-.058.087-.122.183-.195.288-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5c-2.12 0-3.879-1.168-5.168-2.457A13.134 13.134 0 0 1 1.172 8Z" />
                          <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0Z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void login()}
                  className={primaryBtn}
                >
                  {loading ? (
                    <>
                      <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-accent-foreground/30 border-t-accent-foreground" />
                      {t("Signing In...")}
                    </>
                  ) : (
                    t("Sign In")
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => switchMode("forgot")}
                  className="block font-body text-xs font-semibold uppercase tracking-[0.18em] text-eco-green transition hover:text-gold"
                >
                  {t("Forgot Password?")}
                </button>
              </>
            ) : null}

            {/* ── Register ── */}
            {mode === "register" ? (
              <>
                {registerStep === "number" ? (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => void requestOtp("register")}
                    className={primaryBtn}
                  >
                    {loading ? (
                      <>
                        <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-accent-foreground/30 border-t-accent-foreground" />
                        {t("Sending Code...")}
                      </>
                    ) : (
                      t("Send Verification Code")
                    )}
                  </button>
                ) : null}

                {registerStep === "otp" ? (
                  <>
                    <div>
                      <label className="mb-1.5 block font-body text-xs uppercase tracking-[0.14em] text-muted-foreground">
                        {t("Verification Code")}
                      </label>
                      <input
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        placeholder="000000"
                        inputMode="numeric"
                        maxLength={8}
                        className={fieldClass + " text-center tracking-[0.4em] text-xl"}
                        autoComplete="one-time-code"
                      />
                      <p className="mt-1 font-body text-[0.65rem] text-muted-foreground">
                        {t("Check your Telegram app for the code.")}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => void verifyOtp("register")}
                      className={primaryBtn}
                    >
                      {loading ? (
                        <>
                          <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-accent-foreground/30 border-t-accent-foreground" />
                          {t("Verifying...")}
                        </>
                      ) : (
                        t("Verify Code")
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegisterStep("number")}
                      className="block font-body text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground transition hover:text-foreground"
                    >
                      ← {t("Back")}
                    </button>
                  </>
                ) : null}

                {registerStep === "profile" ? (
                  <>
                    <div>
                      <label className="mb-1.5 block font-body text-xs uppercase tracking-[0.14em] text-muted-foreground">
                        {t("Full Name")}
                      </label>
                      <input
                        value={profile.name}
                        onChange={(e) =>
                          setProfile((p) => ({ ...p, name: e.target.value }))
                        }
                        placeholder={t("As it appears on your ID")}
                        className={fieldClass}
                        autoComplete="name"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block font-body text-xs uppercase tracking-[0.14em] text-muted-foreground">
                        {t("Email Address")}
                      </label>
                      <input
                        value={profile.email}
                        onChange={(e) =>
                          setProfile((p) => ({ ...p, email: e.target.value }))
                        }
                        placeholder="investor@example.com"
                        type="email"
                        className={fieldClass}
                        autoComplete="email"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block font-body text-xs uppercase tracking-[0.14em] text-muted-foreground">
                        {t("Date of Birth")}
                      </label>
                      <input
                        value={profile.dob}
                        onChange={(e) =>
                          setProfile((p) => ({ ...p, dob: e.target.value }))
                        }
                        type="date"
                        className={fieldClass}
                        autoComplete="bday"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block font-body text-xs uppercase tracking-[0.14em] text-muted-foreground">
                        {t("Create Password")}
                      </label>
                      <div className="relative">
                        <input
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Min 8 characters"
                          type={showPassword ? "text" : "password"}
                          className={fieldClass + " pr-12"}
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={() => setShowPassword((v) => !v)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          <svg viewBox="0 0 16 16" fill="currentColor" className="h-4 w-4" aria-hidden>
                            <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8ZM1.173 8a13.133 13.133 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13.133 13.133 0 0 1 14.828 8c-.058.087-.122.183-.195.288-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5c-2.12 0-3.879-1.168-5.168-2.457A13.134 13.134 0 0 1 1.172 8Z" />
                            <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0Z" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => void completeRegistration()}
                      className={primaryBtn}
                    >
                      {loading ? (
                        <>
                          <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-accent-foreground/30 border-t-accent-foreground" />
                          {t("Creating Account...")}
                        </>
                      ) : (
                        t("Complete Registration")
                      )}
                    </button>
                  </>
                ) : null}
              </>
            ) : null}

            {/* ── Reset password ── */}
            {mode === "forgot" ? (
              <>
                {resetStep === "number" ? (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => void requestOtp("reset")}
                    className={primaryBtn}
                  >
                    {loading ? (
                      <>
                        <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-accent-foreground/30 border-t-accent-foreground" />
                        {t("Sending Code...")}
                      </>
                    ) : (
                      t("Send Reset Code")
                    )}
                  </button>
                ) : null}

                {resetStep === "otp" ? (
                  <>
                    <div>
                      <label className="mb-1.5 block font-body text-xs uppercase tracking-[0.14em] text-muted-foreground">
                        {t("Reset Code")}
                      </label>
                      <input
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        placeholder="000000"
                        inputMode="numeric"
                        maxLength={8}
                        className={fieldClass + " text-center tracking-[0.4em] text-xl"}
                        autoComplete="one-time-code"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => void verifyOtp("reset")}
                      className={primaryBtn}
                    >
                      {loading ? (
                        <>
                          <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-accent-foreground/30 border-t-accent-foreground" />
                          {t("Verifying...")}
                        </>
                      ) : (
                        t("Verify Reset Code")
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setResetStep("number")}
                      className="block font-body text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground transition hover:text-foreground"
                    >
                      ← {t("Back")}
                    </button>
                  </>
                ) : null}

                {resetStep === "password" ? (
                  <>
                    <div>
                      <label className="mb-1.5 block font-body text-xs uppercase tracking-[0.14em] text-muted-foreground">
                        {t("New Password")}
                      </label>
                      <div className="relative">
                        <input
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Min 8 characters"
                          type={showPassword ? "text" : "password"}
                          className={fieldClass + " pr-12"}
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={() => setShowPassword((v) => !v)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          <svg viewBox="0 0 16 16" fill="currentColor" className="h-4 w-4" aria-hidden>
                            <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8ZM1.173 8a13.133 13.133 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13.133 13.133 0 0 1 14.828 8c-.058.087-.122.183-.195.288-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5c-2.12 0-3.879-1.168-5.168-2.457A13.134 13.134 0 0 1 1.172 8Z" />
                            <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0Z" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => void resetPassword()}
                      className={primaryBtn}
                    >
                      {loading ? (
                        <>
                          <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-accent-foreground/30 border-t-accent-foreground" />
                          {t("Saving Password...")}
                        </>
                      ) : (
                        t("Save New Password")
                      )}
                    </button>
                  </>
                ) : null}
              </>
            ) : null}

            {/* ── Notices ── */}
            {notice ? (
              <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 font-body text-sm text-emerald-700">
                <svg
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden
                >
                  <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14Zm3.354-9.354a.5.5 0 0 0-.708-.708L7 8.586 5.354 6.94a.5.5 0 1 0-.708.708l2 2a.5.5 0 0 0 .708 0l4-4Z" />
                </svg>
                {t(notice)}
              </div>
            ) : null}

            {error ? (
              <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-600">
                <svg
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden
                >
                  <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14ZM8 4a.905.905 0 0 0-.9.995l.35 3.507a.552.552 0 0 0 1.1 0l.35-3.507A.905.905 0 0 0 8 4Zm.002 6a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" />
                </svg>
                {t(error)}
              </div>
            ) : null}
          </div>

          {/* Footer */}
          <div className="mt-8 border-t border-border pt-6">
            <p className="font-body text-xs leading-6 text-muted-foreground">
              {t("By accessing this portal you agree to maintain the confidentiality of all investor materials.")}{" "}
              <Link
                href="/"
                className="font-semibold text-eco-green underline-offset-2 hover:underline"
              >
                {t("Return to website")}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
