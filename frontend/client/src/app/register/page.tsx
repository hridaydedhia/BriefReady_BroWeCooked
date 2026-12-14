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
  UserRound,
} from "lucide-react";
import { BriefReadyLogo } from "@/components/shared/BriefReadyLogo";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUnifiedWorkspace } from "@/hooks/useClientStore";
import { supabaseSignUp } from "@/services/supabaseClient";
import { useMidnightToast } from "@/components/ui/toast";
import { warmRoutes } from "@/lib/routeWarmup";
import { UserRole } from "@/types";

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

type RegisterValues = z.infer<typeof registerSchema>;

const DARK_INPUT_CLASS =
  "h-10 rounded-xl border-white/[0.12] bg-[#080D1A]/75 text-sm text-[#F4F6FC] placeholder:text-[#929DB3]/55 transition-colors focus-visible:border-[#8B9CFF] focus-visible:ring-2 focus-visible:ring-[#8B9CFF]/25";

function UnifiedRegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole: UserRole =
    searchParams.get("role") === "freelancer" ? "freelancer" : "client";

  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [authError, setAuthError] = useState<string | null>(null);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const { supabaseConfigured, setAuthenticatedSession } = useUnifiedWorkspace();
  const { notify } = useMidnightToast();

  useEffect(() => {
    return warmRoutes(
      router,
      ["/client/dashboard", "/freelancer/onboarding", "/login"],
      { staggerMs: 80, maxConcurrent: 2 }
    );
  }, [router]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const isClient = selectedRole === "client";

  const onSubmit = async (values: RegisterValues) => {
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
          title: `${isClient ? "Client" : "Freelancer"} account created`,
          description:
            result.session.role === "freelancer"
              ? "Complete your freelancer profile to submit for review."
              : "Redirecting to your workspace.",
          variant: "success",
        });
        router.replace(dest);
        if (typeof window !== "undefined") {
          window.setTimeout(() => {
            if (window.location.pathname === "/register") {
              window.location.assign(dest);
            }
          }, 1200);
        }
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Registration failed. Please try again."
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
        <div className="flex flex-col items-center text-center">
          <Link href="/" aria-label="BriefReady Home" className="inline-flex items-center">
            <BriefReadyLogo className="h-9 sm:h-10" priority />
          </Link>
          <p className="mt-2.5 text-xs text-[#929DB3]">
            Create your Client or Developer account.
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.10] bg-[#0D1425]/85 p-6 sm:p-7 backdrop-blur-xl shadow-2xl space-y-5">
          <div className="space-y-1">
            <h1 className="text-xl font-semibold tracking-tight text-[#F4F6FC]">
              Create Account
            </h1>
            <p className="text-xs text-[#929DB3]">
              {isClient
                ? "Register your Client workspace account."
                : "Register your Developer / Freelancer account."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/[0.08] bg-[#080D1A]/75 p-1">
            <Link
              href={`/login?role=${selectedRole}`}
              className="flex min-h-[36px] items-center justify-center rounded-lg px-3 py-1.5 text-xs font-medium text-[#929DB3] transition-colors hover:text-[#F4F6FC]"
            >
              Sign In
            </Link>
            <span className="flex min-h-[36px] items-center justify-center rounded-lg bg-white/[0.10] px-3 py-1.5 text-xs font-medium text-[#F4F6FC]">
              Register
            </span>
          </div>

          {needsConfirmation ? (
            <div className="space-y-3.5 rounded-xl border border-[#34D399]/30 bg-[#34D399]/[0.08] p-4 text-xs">
              <div className="flex items-center gap-2 font-medium text-[#34D399]">
                <CheckCircle2 className="h-4 w-4" />
                <span>Check your inbox to verify your email</span>
              </div>
              <p className="text-[#929DB3] leading-relaxed">
                Your {isClient ? "Client" : "Developer / Freelancer"} account has been created in
                Supabase Auth. Confirm your email link, then sign in.
              </p>
              <Link
                href={`/login?role=${selectedRole}`}
                className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#8B9CFF] to-[#A78BFA] px-4 text-xs font-semibold text-[#080D1A] transition hover:brightness-110"
              >
                Go to Sign In
              </Link>
            </div>
          ) : (
            <div className="space-y-3.5">
              {!supabaseConfigured && (
                <div className="flex items-start gap-2.5 rounded-xl border border-[#FBBF24]/30 bg-[#FBBF24]/[0.07] p-3 text-xs text-[#F4F6FC]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" />
                  <p className="text-[#929DB3] leading-relaxed">
                    <span className="font-medium text-[#F4F6FC]">Supabase Auth not configured:</span>{" "}
                    Set <code className="text-[#8B9CFF]">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                    <code className="text-[#8B9CFF]">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>.
                  </p>
                </div>
              )}

              {authError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-[#FB7185]/35 bg-[#FB7185]/10 p-3 text-xs text-[#FB7185]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5" noValidate>
                <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/[0.08] bg-[#080D1A]/75 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRole("client");
                      setAuthError(null);
                    }}
                    className={`flex min-h-[36px] items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      isClient
                        ? "bg-[#8B9CFF]/20 text-[#F4F6FC] border border-[#8B9CFF]/45"
                        : "text-[#929DB3] hover:text-[#F4F6FC] border border-transparent"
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
                    className={`flex min-h-[36px] items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      !isClient
                        ? "bg-[#A78BFA]/20 text-[#F4F6FC] border border-[#A78BFA]/45"
                        : "text-[#929DB3] hover:text-[#F4F6FC] border border-transparent"
                    }`}
                  >
                    <Briefcase className="h-3.5 w-3.5" />
                    <span>Developer</span>
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="fullName" className="text-xs font-medium text-[#F4F6FC]/90">
                      Full name
                    </Label>
                    <div className="relative">
                      <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#929DB3]" />
                      <Input
                        id="fullName"
                        placeholder="Full name"
                        className={`pl-9 ${DARK_INPUT_CLASS}`}
                        {...register("fullName")}
                      />
                    </div>
                    {errors.fullName && (
                      <p className="text-xs text-[#FB7185]">{errors.fullName.message}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="companyOrTitle" className="text-xs font-medium text-[#F4F6FC]/90">
                      {isClient ? "Company" : "Specialty"}
                    </Label>
                    <Input
                      id="companyOrTitle"
                      placeholder={isClient ? "Company name" : "Product Engineer"}
                      className={DARK_INPUT_CLASS}
                      {...register("companyOrTitle")}
                    />
                    {errors.companyOrTitle && (
                      <p className="text-xs text-[#FB7185]">{errors.companyOrTitle.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="reg-email" className="text-xs font-medium text-[#F4F6FC]/90">
                    Email address
                  </Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#929DB3]" />
                    <Input
                      id="reg-email"
                      type="email"
                      autoComplete="email"
                      placeholder={isClient ? "you@company.com" : "specialist@studio.dev"}
                      className={`pl-10 ${DARK_INPUT_CLASS}`}
                      {...register("email")}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-xs text-[#FB7185]">{errors.email.message}</p>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="reg-password" className="text-xs font-medium text-[#F4F6FC]/90">
                      Password
                    </Label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#929DB3]" />
                      <Input
                        id="reg-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="Min. 8 chars"
                        className={`pl-9 pr-9 ${DARK_INPUT_CLASS}`}
                        {...register("password")}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#929DB3] transition-colors hover:text-[#F4F6FC]"
                      >
                        {showPassword ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-xs text-[#FB7185]">{errors.password.message}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="reg-confirm" className="text-xs font-medium text-[#F4F6FC]/90">
                      Confirm
                    </Label>
                    <div className="relative">
                      <Input
                        id="reg-confirm"
                        type={showConfirm ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="Re-enter"
                        className={`pr-9 ${DARK_INPUT_CLASS}`}
                        {...register("confirmPassword")}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((prev) => !prev)}
                        aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                        className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#929DB3] transition-colors hover:text-[#F4F6FC]"
                      >
                        {showConfirm ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="text-xs text-[#FB7185]">{errors.confirmPassword.message}</p>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || !supabaseConfigured}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8B9CFF] to-[#A78BFA] px-5 text-sm font-semibold text-[#080D1A] transition hover:brightness-110 disabled:pointer-events-none disabled:opacity-45"
                >
                  <span>
                    {isSubmitting
                      ? "Creating account..."
                      : isClient
                        ? "Create Client Account"
                        : "Create Developer Account"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <p className="pt-0.5 text-center text-xs text-[#929DB3]">
                Already have a BriefReady account?{" "}
                <Link
                  href={`/login?role=${selectedRole}`}
                  className="font-medium text-[#8B9CFF] hover:text-[#F4F6FC] hover:underline"
                >
                  Sign In
                </Link>
              </p>
            </div>
          )}
        </div>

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

export default function UnifiedRegisterPage() {
  return (
    <Suspense fallback={null}>
      <UnifiedRegisterContent />
    </Suspense>
  );
}
