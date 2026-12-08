"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { BriefReadyLogo } from "@/components/shared/BriefReadyLogo";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabaseResetPassword, isSupabaseConfigured } from "@/services/supabaseClient";

const forgotSchema = z.object({
  email: z.string().email("Enter the email associated with your BriefReady account"),
});

const DARK_INPUT_CLASS =
  "h-10 rounded-xl border-white/[0.12] bg-[#080D1A]/75 text-sm text-[#F4F6FC] placeholder:text-[#929DB3]/55 transition-colors focus-visible:border-[#8B9CFF] focus-visible:ring-2 focus-visible:ring-[#8B9CFF]/25";

function ForgotPasswordContent() {
  const searchParams = useSearchParams();
  const role = searchParams.get("role") === "freelancer" ? "freelancer" : "client";
  const supabaseConfigured = isSupabaseConfigured();

  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof forgotSchema>>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (data: z.infer<typeof forgotSchema>) => {
    setErrorMsg(null);
    const res = await supabaseResetPassword(data.email);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    setSubmittedEmail(data.email);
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
        </div>

        <div className="rounded-2xl border border-white/[0.10] bg-[#0D1425]/85 p-6 sm:p-7 backdrop-blur-xl shadow-2xl space-y-5">
          <div className="space-y-1">
            <h1 className="text-xl font-semibold tracking-tight text-[#F4F6FC]">
              Reset Password
            </h1>
            <p className="text-xs text-[#929DB3]">
              Enter your account email and we will dispatch a recovery link.
            </p>
          </div>

          {!supabaseConfigured && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#FBBF24]/30 bg-[#FBBF24]/[0.07] p-3 text-xs text-[#929DB3]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" />
              <span>
                Supabase Auth is not configured in this environment. Set Supabase
                environment variables to enable email password recovery.
              </span>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#FB7185]/35 bg-[#FB7185]/10 p-3 text-xs text-[#FB7185]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {submittedEmail ? (
            <div className="space-y-4 rounded-xl border border-[#34D399]/30 bg-[#34D399]/[0.08] p-4 text-sm">
              <div className="flex items-center gap-2 font-medium text-[#34D399]">
                <CheckCircle2 className="h-4 w-4" />
                <span>Reset Email Dispatched</span>
              </div>
              <p className="text-xs text-[#929DB3] leading-relaxed">
                If an account exists for{" "}
                <span className="font-medium text-[#F4F6FC]">{submittedEmail}</span>, a
                password reset email has been sent via Supabase Auth.
              </p>
              <Link
                href={`/login?role=${role}`}
                className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-white/[0.14] bg-[#080D1A]/75 px-4 text-xs font-medium text-[#F4F6FC] transition-colors hover:bg-[#080D1A]"
              >
                Return to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="reset-email" className="text-xs font-medium text-[#F4F6FC]/90">
                  Account email
                </Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#929DB3]" />
                  <Input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    className={`pl-10 ${DARK_INPUT_CLASS}`}
                    {...register("email")}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-[#FB7185]">{errors.email.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !supabaseConfigured}
                className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#8B9CFF] to-[#A78BFA] px-5 text-sm font-semibold text-[#080D1A] transition hover:brightness-110 disabled:pointer-events-none disabled:opacity-45"
              >
                {isSubmitting ? "Sending..." : "Send Reset Link"}
              </button>
            </form>
          )}

          <div className="pt-1 text-center">
            <Link
              href={`/login?role=${role}`}
              className="inline-flex items-center gap-1.5 text-xs text-[#929DB3] transition-colors hover:text-[#F4F6FC]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ForgotPasswordContent />
    </Suspense>
  );
}
