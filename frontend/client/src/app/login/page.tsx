
"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  UserRound,
} from "lucide-react";

import { BriefReadyLogo } from "@/components/shared/BriefReadyLogo";
import { DemoAccessPanel } from "@/components/auth/DemoAccessPanel";
import { ThemeSelector } from "@/components/theme/ThemeSelector";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMidnightToast } from "@/components/ui/toast";
import { useUnifiedWorkspace } from "@/hooks/useClientStore";
import { resolveDestinationForSession } from "@/lib/demoAccounts";
import { warmRoutes } from "@/lib/routeWarmup";
import { supabaseSignIn, supabaseSignUp } from "@/services/supabaseClient";
import { UserRole } from "@/types";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const registerSchema = z
  .object({
    fullName: z.string().min(2, "Enter your full name"),
    companyOrTitle: z.string().min(2, "Required"),
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

const DARK_INPUT_CLASS =
  "h-10 rounded-xl border-white/[0.12] bg-[#080D1A]/75 text-sm text-[#F4F6FC] placeholder:text-[#929DB3]/55 transition-colors focus-visible:border-[#8B9CFF] focus-visible:ring-2 focus-visible:ring-[#8B9CFF]/25";

function CommonLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const modeParam = searchParams.get("mode");

  const initialMode: "login" | "register" | "demo" =
    modeParam === "register"
      ? "register"
      : modeParam === "demo"
        ? "demo"
        : "login";

  const initialRole: UserRole =
    searchParams.get("role") === "freelancer" ? "freelancer" : "client";

  const [authMode, setAuthMode] = useState<"login" | "register" | "demo">(initialMode);
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [authError, setAuthError] = useState<string | null>(null);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);

  const {
    authSession,
    supabaseConfigured,
    setAuthenticatedSession,
  } = useUnifiedWorkspace();

  const { notify } = useMidnightToast();

  useEffect(() => {
    return warmRoutes(
      router,
      ["/client/dashboard", "/freelancer/dashboard"],
      { staggerMs: 250, maxConcurrent: 1 }
    );
  }, [router]);

  const navigateToDestination = (dest: string) => {
    router.replace(dest);

    if (typeof window !== "undefined") {
      window.setTimeout(() => {
        if (window.location.pathname === "/login") {
          window.location.assign(dest);
        }
      }, 1200);
    }
  };

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const isClient = selectedRole === "client";

  const switchMode = (mode: "login" | "register", role?: UserRole) => {
    setAuthMode(mode);

    if (role) {
      setSelectedRole(role);
    }

    setAuthError(null);
    setNeedsConfirmation(false);
  };

  const onLoginSubmit = async (values: LoginFormValues) => {
    setAuthError(null);

    try {
      const result = await supabaseSignIn(values.email, values.password);

      if (result.error || !result.session) {
        setAuthError(result.error || "Sign-in failed.");
        return;
      }

      const dest = resolveDestinationForSession(result.session);

      void setAuthenticatedSession(result.session);

      notify({
        title: `Signed in as ${
          result.session.role === "admin"
            ? "Administrator"
            : result.session.role === "freelancer"
              ? "Developer / Freelancer"
              : "Client"
        }`,
        description: `Welcome back, ${result.session.displayName}. Redirecting to your workspace.`,
        variant: "success",
      });

      navigateToDestination(dest);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again."
      );
    }
  };

  const onRegisterSubmit = async (values: RegisterValues) => {
    setAuthError(null);

    try {
      const result = await supabaseSignUp({
        email: values.email,
        password: values.password,
        fullName: values.fullName,
        role: selectedRole === "freelancer" ? "freelancer" : "client",
        companyOrTitle: values.companyOrTitle,
      });

      if (result.error) {
        setAuthError(result.error);
        return;
      }

      if (result.needsEmailConfirmation) {
        setNeedsConfirmation(true);
        return;
      }

      if (result.session) {
        const dest =
          result.session.role === "freelancer"
            ? "/freelancer/onboarding"
            : "/client/dashboard";

        void setAuthenticatedSession(result.session);

        notify({
          title: `${isClient ? "Client" : "Developer / Freelancer"} account created`,
          description:
            result.session.role === "freelancer"
              ? "Complete your freelancer onboarding profile to unlock the workspace."
              : "Redirecting to your workspace.",
          variant: "success",
        });

        navigateToDestination(dest);
      }
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : "Registration failed. Please try again."
      );
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#080D1A] px-4 py-10 text-[#F4F6FC]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_75%_45%_at_50%_0%,rgba(139,156,255,0.14),transparent)]"
      />

      <div className="relative z-10 w-full max-w-md space-y-6">

        {/* Logo */}
        <div className="flex flex-col items-center text-center">
          <Link href="/" aria-label="BriefReady Home" className="inline-flex items-center">
            <BriefReadyLogo className="h-9 sm:h-10" priority />
          </Link>

          <p className="mt-2.5 text-xs text-[#929DB3]">
            Sign in to your Client or Developer workspace.
          </p>
        </div>

        <div className="space-y-5 rounded-2xl border border-white/[0.10] bg-[#0D1425]/85 p-6 shadow-2xl backdrop-blur-xl sm:p-7">

          {/* Heading */}
          <div className="space-y-1">
            <h1 className="text-xl font-semibold tracking-tight text-[#F4F6FC]">
              {authMode === "login" ? "Welcome Back" : "Create Account"}
            </h1>

            <p className="text-xs text-[#929DB3]">
              {authMode === "login"
                ? "Enter your credentials to continue."
                : "Register a Client or Developer account."}
            </p>
          </div>

          {/* Existing Session */}
          {authSession && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#34D399]/35 bg-[#34D399]/[0.08] px-4 py-3 text-xs">
              <div className="min-w-0">
                <p className="truncate font-semibold text-[#F4F6FC]">
                  Signed in as {authSession.displayName}
                </p>
                <p className="truncate text-[var(--br-muted)]">
                  {authSession.email}
                </p>
              </div>

              <Button
                type="button"
                size="sm"
                onClick={() =>
                  navigateToDestination(resolveDestinationForSession(authSession))
                }
              >
                <span>Open Dashboard</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}

          {/* Mode Switcher */}
          <div
            style={{
              borderColor: "var(--br-border)",
              backgroundColor: "var(--br-surface)",
            }}
            className="grid grid-cols-3 gap-1 rounded-xl border p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={authMode === "login"}
              onClick={() => switchMode("login")}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                authMode === "login"
                  ? "bg-white/[0.10] text-[#F4F6FC]"
                  : "text-[#929DB3] hover:text-[#F4F6FC]"
              }`}
            >
              Sign In
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={authMode === "register"}
              onClick={() => switchMode("register")}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                authMode === "register"
                  ? "bg-white/[0.10] text-[#F4F6FC]"
                  : "text-[#929DB3] hover:text-[#F4F6FC]"
              }`}
            >
              Register
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthMode("demo");
                setAuthError(null);
                setNeedsConfirmation(false);
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                authMode === "demo"
                  ? "bg-gradient-to-r from-[var(--br-accent)] to-[var(--br-accent-2)] font-semibold text-[#080D1A]"
                  : "text-[var(--br-muted)] hover:text-[var(--br-text)]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Demo</span>
            </button>
          </div>

          {/* Main Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {authMode === "login"
                  ? "Account Sign In"
                  : authMode === "demo"
                    ? "Live Demo Accounts"
                    : isClient
                      ? "Create Client Account"
                      : "Create Developer / Freelancer Account"}
              </CardTitle>

              <CardDescription>
                {authMode === "login"
                  ? "Enter your email and password. You will be routed automatically to your Client or Developer workspace."
                  : authMode === "demo"
                    ? "Launch a preloaded Client or Freelancer account to view existing projects and live dashboard data."
                    : "Choose your role and create your account to access your workspace."}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">

              {/* Supabase Configuration Warning */}
              {!supabaseConfigured && authMode !== "demo" && (
                <div className="flex items-start gap-2.5 rounded-xl border border-[#FBBF24]/35 bg-[#FBBF24]/[0.08] p-3 text-xs">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" />

                  <p className="leading-relaxed text-[var(--br-muted)]">
                    <strong className="text-[var(--br-text)]">
                      Supabase Auth not configured:
                    </strong>{" "}
                    Real account sign-in and registration activate once{" "}
                    <code className="text-[var(--br-text)]">
                      NEXT_PUBLIC_SUPABASE_URL
                    </code>{" "}
                    and{" "}
                    <code className="text-[var(--br-text)]">
                      NEXT_PUBLIC_SUPABASE_ANON_KEY
                    </code>{" "}
                    are set in{" "}
                    <code className="text-[var(--br-text)]">
                      frontend/client/.env.local
                    </code>.
                  </p>
                </div>
              )}

              {/* Authentication Error */}
              {authError && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#FB7185]/30 bg-[#FB7185]/[0.08] p-3 text-xs text-[#FB7185]"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <p>{authError}</p>
                  </div>
                </div>
              )}

              {/* LOGIN MODE */}
              {authMode === "login" && (
                <form
                  onSubmit={loginForm.handleSubmit(onLoginSubmit)}
                  className="space-y-4"
                  noValidate
                >
                  {/* Email */}
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="login-email"
                      className="text-xs font-medium text-[#F4F6FC]/90"
                    >
                      Email address
                    </Label>

                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#929DB3]" />

                      <Input
                        id="login-email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@company.com"
                        className={`pl-10 ${DARK_INPUT_CLASS}`}
                        {...loginForm.register("email")}
                      />
                    </div>

                    {loginForm.formState.errors.email && (
                      <p className="text-xs text-[#FB7185]">
                        {loginForm.formState.errors.email.message}
                      </p>
                    )}
                  </div>

                  {/* Password */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Label
                        htmlFor="login-password"
                        className="text-xs font-medium text-[#F4F6FC]/90"
                      >
                        Password
                      </Label>

                      <Link
                        href="/forgot-password"
                        className="whitespace-nowrap text-xs text-[#8B9CFF] transition-colors hover:text-[#F4F6FC] hover:underline"
                      >
                        Forgot password?
                      </Link>
                    </div>

                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#929DB3]" />

                      <Input
                        id="login-password"
                        type={showLoginPassword ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        className={`pl-9 pr-10 ${DARK_INPUT_CLASS}`}
                        {...loginForm.register("password")}
                      />

                      <button
                        type="button"
                        onClick={() => setShowLoginPassword((prev) => !prev)}
                        aria-label={
                          showLoginPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#929DB3] transition-colors hover:text-[#F4F6FC]"
                      >
                        {showLoginPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    {loginForm.formState.errors.password && (
                      <p className="text-xs text-[#FB7185]">
                        {loginForm.formState.errors.password.message}
                      </p>
                    )}
                  </div>

                  {/* Sign In Button */}
                  <button
                    type="submit"
                    disabled={
                      loginForm.formState.isSubmitting || !supabaseConfigured
                    }
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8B9CFF] to-[#A78BFA] px-5 text-sm font-semibold text-[#080D1A] transition hover:brightness-110 disabled:pointer-events-none disabled:opacity-45"
                  >
                    <span>
                      {loginForm.formState.isSubmitting
                        ? "Signing in..."
                        : "Sign In"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <p className="pt-1 text-center text-xs text-[#929DB3]">
                    New to BriefReady?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("register", "client")}
                      className="font-medium text-[#8B9CFF] hover:text-[#F4F6FC] hover:underline"
                    >
                      Register a Client or Developer account
                    </button>
                  </p>

                  <DemoAccessPanel variant="compact" />
                </form>
              )}

              {/* DEMO MODE */}
              {authMode === "demo" && (
                <div className="space-y-4">
                  <DemoAccessPanel
                    variant="full"
                    columns={1}
                    showDemoPageLink={false}
                  />

                  <div className="flex items-center justify-between text-xs text-[var(--br-muted)]">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("login");
                        setAuthError(null);
                      }}
                      className="font-medium text-[var(--br-accent)] hover:underline"
                    >
                      &larr; Back to Email Sign In
                    </button>

                    <Link
                      href="/demo"
                      className="font-medium text-[var(--br-accent)] hover:underline"
                    >
                      Open Standalone Demo Page &rarr;
                    </Link>
                  </div>
                </div>
              )}

              {/* EMAIL CONFIRMATION */}
              {authMode === "register" && needsConfirmation && (
                <div className="space-y-3.5 rounded-xl border border-[#34D399]/30 bg-[#34D399]/[0.08] p-4 text-xs">
                  <div className="flex items-center gap-2 font-medium text-[#34D399]">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Check Your Inbox to Confirm Email</span>
                  </div>

                  <p className="leading-relaxed text-[#929DB3]">
                    Supabase sent a confirmation email. Once verified, sign in
                    above and you will be routed directly to your{" "}
                    {isClient ? "Client" : "Developer / Freelancer"} workspace.
                  </p>

                  <button
                    type="button"
                    onClick={() => switchMode("login")}
                    className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-white/[0.14] bg-[#080D1A]/75 px-4 text-xs font-medium text-[#F4F6FC] transition-colors hover:bg-[#080D1A]"
                  >
                    Back to Sign In
                  </button>
                </div>
              )}

              {/* REGISTRATION MODE */}
              {authMode === "register" && !needsConfirmation && (
                <form
                  onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
                  className="space-y-3.5"
                  noValidate
                >
                  {/* Role Selection */}
                  <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/[0.08] bg-[#080D1A]/75 p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRole("client");
                        setAuthError(null);
                      }}
                      className={`flex min-h-[36px] items-center justify-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        isClient
                          ? "border-[#8B9CFF]/45 bg-[#8B9CFF]/20 text-[#F4F6FC]"
                          : "border-transparent text-[#929DB3] hover:text-[#F4F6FC]"
                      }`}
                    >
                      <Building2 className="h-3.5 w-3.5" />
                      <span>Client</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRole("freelancer");
                        setAuthError(null);
                      }}
                      className={`flex min-h-[36px] items-center justify-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        !isClient
                          ? "border-[#A78BFA]/45 bg-[#A78BFA]/20 text-[#F4F6FC]"
                          : "border-transparent text-[#929DB3] hover:text-[#F4F6FC]"
                      }`}
                    >
                      <Briefcase className="h-3.5 w-3.5" />
                      <span>Developer</span>
                    </button>
                  </div>

                  {/* Name and Company */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label
                        htmlFor="reg-fullName"
                        className="text-xs font-medium text-[#F4F6FC]/90"
                      >
                        Full name
                      </Label>

                      <div className="relative">
                        <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#929DB3]" />

                        <Input
                          id="reg-fullName"
                          placeholder="Full name"
                          className={`pl-9 ${DARK_INPUT_CLASS}`}
                          {...registerForm.register("fullName")}
                        />
                      </div>

                      {registerForm.formState.errors.fullName && (
                        <p className="text-xs text-[#FB7185]">
                          {registerForm.formState.errors.fullName.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <Label
                        htmlFor="reg-companyOrTitle"
                        className="text-xs font-medium text-[#F4F6FC]/90"
                      >
                        {isClient ? "Company" : "Specialty"}
                      </Label>

                      <Input
                        id="reg-companyOrTitle"
                        placeholder={
                          isClient ? "Company name" : "Product Engineer"
                        }
                        className={DARK_INPUT_CLASS}
                        {...registerForm.register("companyOrTitle")}
                      />

                      {registerForm.formState.errors.companyOrTitle && (
                        <p className="text-xs text-[#FB7185]">
                          {registerForm.formState.errors.companyOrTitle.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Registration Email */}
                  <div className="space-y-1">
                    <Label
                      htmlFor="reg-email"
                      className="text-xs font-medium text-[#F4F6FC]/90"
                    >
                      Email address
                    </Label>

                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#929DB3]" />

                      <Input
                        id="reg-email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@company.com"
                        className={`pl-10 ${DARK_INPUT_CLASS}`}
                        {...registerForm.register("email")}
                      />
                    </div>

                    {registerForm.formState.errors.email && (
                      <p className="text-xs text-[#FB7185]">
                        {registerForm.formState.errors.email.message}
                      </p>
                    )}
                  </div>

                  {/* Password Fields */}
                  <div className="grid gap-3 sm:grid-cols-2">

                    {/* Registration Password */}
                    <div className="space-y-1">
                      <Label
                        htmlFor="reg-password"
                        className="text-xs font-medium text-[#F4F6FC]/90"
                      >
                        Password
                      </Label>

                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#929DB3]" />

                        <Input
                          id="reg-password"
                          type={showRegPassword ? "text" : "password"}
                          autoComplete="new-password"
                          placeholder="Min. 8 chars"
                          className={`pl-9 pr-9 ${DARK_INPUT_CLASS}`}
                          {...registerForm.register("password")}
                        />

                        <button
                          type="button"
                          onClick={() => setShowRegPassword((prev) => !prev)}
                          aria-label={
                            showRegPassword ? "Hide password" : "Show password"
                          }
                          className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#929DB3] transition-colors hover:text-[#F4F6FC]"
                        >
                          {showRegPassword ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>

                      {registerForm.formState.errors.password && (
                        <p className="text-xs text-[#FB7185]">
                          {registerForm.formState.errors.password.message}
                        </p>
                      )}
                    </div>

                    {/* Confirm Password */}
                    <div className="space-y-1">
                      <Label
                        htmlFor="reg-confirm"
                        className="text-xs font-medium text-[#F4F6FC]/90"
                      >
                        Confirm
                      </Label>

                      <div className="relative">
                        <Input
                          id="reg-confirm"
                          type={showRegConfirm ? "text" : "password"}
                          autoComplete="new-password"
                          placeholder="Re-enter"
                          className={`pr-9 ${DARK_INPUT_CLASS}`}
                          {...registerForm.register("confirmPassword")}
                        />

                        <button
                          type="button"
                          onClick={() => setShowRegConfirm((prev) => !prev)}
                          aria-label={
                            showRegConfirm
                              ? "Hide confirm password"
                              : "Show confirm password"
                          }
                          className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#929DB3] transition-colors hover:text-[#F4F6FC]"
                        >
                          {showRegConfirm ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>

                      {registerForm.formState.errors.confirmPassword && (
                        <p className="text-xs text-[#FB7185]">
                          {registerForm.formState.errors.confirmPassword.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Create Account Button */}
                  <button
                    type="submit"
                    disabled={
                      registerForm.formState.isSubmitting || !supabaseConfigured
                    }
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8B9CFF] to-[#A78BFA] px-5 text-sm font-semibold text-[#080D1A] transition hover:brightness-110 disabled:pointer-events-none disabled:opacity-45"
                  >
                    <span>
                      {registerForm.formState.isSubmitting
                        ? "Creating account..."
                        : isClient
                          ? "Create Client Account"
                          : "Create Developer Account"}
                    </span>

                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <p className="pt-0.5 text-center text-xs text-[#929DB3]">
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      className="font-medium text-[#8B9CFF] hover:text-[#F4F6FC] hover:underline"
                    >
                      Sign In
                    </button>
                  </p>
                </form>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Back to Home */}
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#929DB3] transition-colors hover:text-[#F4F6FC]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function UnifiedLoginPage() {
  return (
    <Suspense fallback={null}>
      <CommonLoginContent />
    </Suspense>
  );
}
