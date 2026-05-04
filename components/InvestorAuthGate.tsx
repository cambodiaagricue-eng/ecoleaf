"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import BackToAmenitiesButton from "@/components/BackToAmenitiesButton";
import { useLanguage } from "@/components/LanguageProvider";

type Mode = "login" | "register" | "forgot";
type RegisterStep = "number" | "otp" | "profile";
type ResetStep = "number" | "otp" | "password";

const fieldClass =
  "w-full rounded-[1.05rem] border border-border bg-white px-4 py-4 font-body text-sm text-foreground outline-none transition focus:border-gold";

const primaryButtonClass =
  "inline-flex w-full items-center justify-center rounded-full bg-[linear-gradient(135deg,#f2b23b_0%,#e28300_100%)] px-6 py-4 font-body text-xs uppercase tracking-[0.2em] text-accent-foreground transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70";

const secondaryButtonClass =
  "font-body text-xs font-semibold uppercase tracking-[0.18em] text-eco-green transition hover:text-gold";

export default function InvestorAuthGate() {
  const { t } = useLanguage();
  const [mode, setMode] = useState<Mode>("login");
  const [registerStep, setRegisterStep] = useState<RegisterStep>("number");
  const [resetStep, setResetStep] = useState<ResetStep>("number");
  const [telegramNumber, setTelegramNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    dob: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const resetMessages = () => {
    setError("");
    setNotice("");
  };

  const requestOtp = async (purpose: "register" | "reset") => {
    setLoading(true);
    resetMessages();

    try {
      const response = await fetch("/api/investor-auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ telegramNumber, purpose }),
      });
      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(result.error || "Unable to send verification code.");
        return;
      }

      setOtp("");
      setNotice("Verification code sent through Telegram Gateway.");

      if (purpose === "register") {
        setRegisterStep("otp");
      } else {
        setResetStep("otp");
      }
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
      const response = await fetch("/api/investor-auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ telegramNumber, otp, purpose }),
      });
      const result = (await response.json()) as {
        error?: string;
        registrationComplete?: boolean;
      };

      if (!response.ok) {
        setError(result.error || "Unable to verify code.");
        return;
      }

      setOtp("");

      if (purpose === "register") {
        if (result.registrationComplete) {
          setMode("login");
          setNotice("Phone verified. This account already exists, so please sign in.");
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
      const response = await fetch("/api/investor-auth/complete-registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          telegramNumber,
          ...profile,
          password: newPassword,
        }),
      });
      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(result.error || "Unable to complete registration.");
        return;
      }

      const loginResult = await signIn("credentials", {
        telegramNumber,
        password: newPassword,
        redirect: false,
      });

      if (loginResult?.ok) {
        window.location.reload();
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
      window.location.reload();
      return;
    }

    setError("Invalid login details or incomplete investor registration.");
  };

  const resetPassword = async () => {
    setLoading(true);
    resetMessages();

    try {
      const response = await fetch("/api/investor-auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ telegramNumber, password: newPassword }),
      });
      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(result.error || "Unable to reset password.");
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

  const switchMode = (nextMode: Mode) => {
    setMode(nextMode);
    resetMessages();
    setOtp("");
    setPassword("");
    setNewPassword("");
  };

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,hsl(var(--background))_0%,#f7f3eb_52%,hsl(var(--background))_100%)]">
      <section className="relative overflow-hidden py-24">
        <div className="absolute left-[-8rem] top-16 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
        <div className="absolute right-[-10rem] top-1/3 h-96 w-96 rounded-full bg-eco-green/10 blur-3xl" />

        <div className="container relative mx-auto px-6">
          <BackToAmenitiesButton href="/#investor-update" />

          <div className="mx-auto mt-10 grid max-w-6xl gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
            <div>
              <p className="inline-flex rounded-full border border-gold/20 bg-gold/10 px-4 py-1.5 font-body text-[0.62rem] uppercase tracking-[0.32em] text-[#e78200]">
                {t("Investor Access")}
              </p>
              <h1 className="mt-6 font-display text-4xl leading-tight text-foreground md:text-6xl">
                {t("Verify with Telegram Gateway")}
              </h1>
              <p className="mt-6 max-w-xl font-body text-base leading-8 text-muted-foreground">
                {t(
                  "Enter the phone number connected to Telegram. Telegram Gateway will send the verification code, then you can complete your investor profile and password.",
                )}
              </p>
            </div>

            <div className="rounded-[2rem] border border-white/55 bg-white/90 p-6 shadow-[0_30px_90px_-54px_rgba(32,51,42,0.26)] md:p-8">
              <div className="grid grid-cols-3 gap-2 rounded-full bg-muted p-1">
                {(["login", "register", "forgot"] as Mode[]).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => switchMode(item)}
                    className={`rounded-full px-3 py-3 font-body text-[0.68rem] font-semibold uppercase tracking-[0.12em] transition ${
                      mode === item
                        ? "bg-white text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {t(item === "forgot" ? "Reset" : item)}
                  </button>
                ))}
              </div>

              <div className="mt-8 space-y-5">
                <input
                  value={telegramNumber}
                  onChange={(event) => setTelegramNumber(event.target.value)}
                  placeholder={t("Telegram phone number, e.g. +85512345678")}
                  className={fieldClass}
                />

                {mode === "login" ? (
                  <>
                    <input
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder={t("Password")}
                      type="password"
                      className={fieldClass}
                    />
                    <button
                      type="button"
                      disabled={loading}
                      onClick={login}
                      className={primaryButtonClass}
                    >
                      {loading ? t("Signing In...") : t("Login")}
                    </button>
                    <button
                      type="button"
                      onClick={() => switchMode("forgot")}
                      className={secondaryButtonClass}
                    >
                      {t("Forgot Password")}
                    </button>
                  </>
                ) : null}

                {mode === "register" ? (
                  <>
                    {registerStep === "number" ? (
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => requestOtp("register")}
                        className={primaryButtonClass}
                      >
                        {loading ? t("Sending Code...") : t("Register")}
                      </button>
                    ) : null}

                    {registerStep === "otp" ? (
                      <>
                        <input
                          value={otp}
                          onChange={(event) => setOtp(event.target.value)}
                          placeholder={t("Verification code")}
                          inputMode="numeric"
                          className={fieldClass}
                        />
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => verifyOtp("register")}
                          className={primaryButtonClass}
                        >
                          {loading ? t("Verifying...") : t("Verify Number")}
                        </button>
                      </>
                    ) : null}

                    {registerStep === "profile" ? (
                      <>
                        <input
                          value={profile.name}
                          onChange={(event) =>
                            setProfile((current) => ({
                              ...current,
                              name: event.target.value,
                            }))
                          }
                          placeholder={t("Full name")}
                          className={fieldClass}
                        />
                        <input
                          value={profile.email}
                          onChange={(event) =>
                            setProfile((current) => ({
                              ...current,
                              email: event.target.value,
                            }))
                          }
                          placeholder={t("Email address")}
                          type="email"
                          className={fieldClass}
                        />
                        <input
                          value={profile.dob}
                          onChange={(event) =>
                            setProfile((current) => ({
                              ...current,
                              dob: event.target.value,
                            }))
                          }
                          type="date"
                          className={fieldClass}
                        />
                        <input
                          value={newPassword}
                          onChange={(event) => setNewPassword(event.target.value)}
                          placeholder={t("Create password")}
                          type="password"
                          className={fieldClass}
                        />
                        <button
                          type="button"
                          disabled={loading}
                          onClick={completeRegistration}
                          className={primaryButtonClass}
                        >
                          {loading ? t("Creating Account...") : t("Create Password")}
                        </button>
                      </>
                    ) : null}
                  </>
                ) : null}

                {mode === "forgot" ? (
                  <>
                    {resetStep === "number" ? (
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => requestOtp("reset")}
                        className={primaryButtonClass}
                      >
                        {loading ? t("Sending Code...") : t("Send Reset Code")}
                      </button>
                    ) : null}

                    {resetStep === "otp" ? (
                      <>
                        <input
                          value={otp}
                          onChange={(event) => setOtp(event.target.value)}
                          placeholder={t("Reset code")}
                          inputMode="numeric"
                          className={fieldClass}
                        />
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => verifyOtp("reset")}
                          className={primaryButtonClass}
                        >
                          {loading ? t("Verifying...") : t("Verify Reset Code")}
                        </button>
                      </>
                    ) : null}

                    {resetStep === "password" ? (
                      <>
                        <input
                          value={newPassword}
                          onChange={(event) => setNewPassword(event.target.value)}
                          placeholder={t("New password")}
                          type="password"
                          className={fieldClass}
                        />
                        <button
                          type="button"
                          disabled={loading}
                          onClick={resetPassword}
                          className={primaryButtonClass}
                        >
                          {loading ? t("Saving Password...") : t("Save New Password")}
                        </button>
                      </>
                    ) : null}
                  </>
                ) : null}

                {notice ? (
                  <p className="rounded-[1.1rem] border border-emerald-200 bg-emerald-50 px-4 py-3 font-body text-sm text-emerald-700">
                    {t(notice)}
                  </p>
                ) : null}

                {error ? (
                  <p className="rounded-[1.1rem] border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-600">
                    {t(error)}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
