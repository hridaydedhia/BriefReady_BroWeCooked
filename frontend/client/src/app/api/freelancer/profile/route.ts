import { NextRequest, NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/supabaseServer";
import {
  computeFreelancerCompletion,
  createEmptyOnboardingProfile,
  freelancerDraftSchema,
  freelancerSubmitSchema,
} from "@/lib/freelancerOnboarding";
import {
  createResumeSignedUrl,
  mapDbRowsToOnboardingProfile,
} from "@/lib/freelancerProfileMapper";

export async function GET(req: NextRequest) {
  const auth = await requireAuthenticatedUser(req);
  if (!auth.ok) return auth.response;

  const { user, userClient, adminClient } = auth;
  const db = adminClient || userClient;

  if (user.role !== "freelancer" && user.role !== "admin") {
    return NextResponse.json(
      { error: "Only freelancer accounts can access freelancer onboarding" },
      { status: 403 }
    );
  }

  const [{ data: profileRow, error: profileErr }, { data: baseProfileRow }] =
    await Promise.all([
      db.from("freelancer_profiles").select("*").eq("user_id", user.id).maybeSingle(),
      db.from("profiles").select("metadata").eq("id", user.id).maybeSingle(),
    ]);

  if (profileErr) {
    return NextResponse.json({ error: profileErr.message }, { status: 500 });
  }

  const profileMetadata =
    (baseProfileRow?.metadata as Record<string, unknown> | undefined) || null;

  if (!profileRow) {
    const empty = createEmptyOnboardingProfile(
      user.id,
      user.fullName,
      user.email,
      user.professionalTitle || ""
    );
    empty.shortBio = user.bio || "";
    const { percentage } = computeFreelancerCompletion(empty);
    empty.profileCompletion = percentage;
    return NextResponse.json({ profile: empty });
  }

  const { data: projectRows, error: projErr } = await db
    .from("freelancer_projects")
    .select("*")
    .eq("freelancer_user_id", user.id)
    .order("display_order", { ascending: true });

  if (projErr) {
    return NextResponse.json({ error: projErr.message }, { status: 500 });
  }

  const signedResumeUrl = await createResumeSignedUrl(
    db,
    profileRow.resume_path as string | null
  );

  const mappedProfile = mapDbRowsToOnboardingProfile(
    profileRow,
    projectRows || [],
    signedResumeUrl,
    profileMetadata
  );
  const liveCompletion = computeFreelancerCompletion(mappedProfile);
  mappedProfile.profileCompletion = liveCompletion.percentage;

  // If a previously submitted profile is actually 100% complete and stuck in pending_review,
  // auto-verify it cleanly when service_role is available (and not rejected/suspended).
  if (
    adminClient &&
    mappedProfile.status === "pending_review" &&
    liveCompletion.percentage === 100
  ) {
    const nowIso = new Date().toISOString();
    await adminClient
      .from("freelancer_profiles")
      .update({
        status: "approved",
        profile_completion: 100,
        reviewed_at: nowIso,
        updated_at: nowIso,
      })
      .eq("user_id", user.id);
    await adminClient
      .from("profiles")
      .update({ onboarded: true, updated_at: nowIso })
      .eq("id", user.id);
    mappedProfile.status = "approved";
    mappedProfile.reviewedAt = nowIso;
  } else if (
    Number(profileRow.profile_completion ?? 0) !== liveCompletion.percentage
  ) {
    await db
      .from("freelancer_profiles")
      .update({ profile_completion: liveCompletion.percentage })
      .eq("user_id", user.id);
  }

  return NextResponse.json({
    profile: mappedProfile,
  });
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuthenticatedUser(req);
  if (!auth.ok) return auth.response;

  const { user, userClient, adminClient } = auth;
  if (user.role !== "freelancer") {
    return NextResponse.json(
      { error: "Only freelancer accounts can update their onboarding profile" },
      { status: 403 }
    );
  }

  let body: { action?: "save_draft" | "submit_review"; profile?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const action = body.action === "submit_review" ? "submit_review" : "save_draft";
  const schema =
    action === "submit_review" ? freelancerSubmitSchema : freelancerDraftSchema;

  const parsed = schema.safeParse(body.profile);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Validation failed",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const db = adminClient || userClient;

  // Check existing status so suspended accounts cannot self-modify
  const { data: existingRow } = await db
    .from("freelancer_profiles")
    .select("status")
    .eq("user_id", user.id)
    .maybeSingle();

  if (existingRow?.status === "suspended") {
    return NextResponse.json(
      { error: "Your profile is currently suspended. Contact an administrator." },
      { status: 403 }
    );
  }

  const data = parsed.data;
  const completion = computeFreelancerCompletion({
    ...data,
    userId: user.id,
  });

  const canAutoApprove =
    Boolean(adminClient) &&
    completion.percentage === 100 &&
    existingRow?.status !== "rejected" &&
    existingRow?.status !== "suspended";

  const keepApproved =
    Boolean(adminClient) &&
    existingRow?.status === "approved" &&
    completion.percentage === 100;

  const nextStatus =
    keepApproved || (action === "submit_review" && canAutoApprove)
      ? "approved"
      : action === "submit_review"
        ? "pending_review"
        : "draft";

  const nowIso = new Date().toISOString();

  const upsertPayload = {
    user_id: user.id,
    full_name: data.fullName,
    professional_headline: data.professionalHeadline,
    avatar_url: data.avatarUrl || null,
    avatar_path: data.avatarPath || null,
    contact_email: data.contactEmail,
    short_bio: data.shortBio,
    years_of_experience: data.yearsOfExperience,
    current_role_title: data.currentRoleTitle || null,
    skills: data.skills,
    skill_categories: data.skillCategories,
    resume_url: data.resumeUrl || null,
    resume_path: data.resumePath || null,
    resume_filename: data.resumeFilename || null,
    github_url: data.githubUrl || null,
    portfolio_url: data.portfolioUrl || null,
    linkedin_url: data.linkedinUrl || null,
    other_links: data.otherLinks,
    pricing_type: data.pricingType,
    starting_rate: data.startingRate,
    currency: data.currency,
    status: nextStatus,
    profile_completion: completion.percentage,
    submitted_at: action === "submit_review" ? nowIso : undefined,
    reviewed_at: nextStatus === "approved" ? nowIso : undefined,
    updated_at: nowIso,
  };

  // Use adminClient when setting approved status (trigger allows service_role); otherwise userClient
  const writeClient = nextStatus === "approved" && adminClient ? adminClient : userClient;
  const { error: upsertErr } = await writeClient
    .from("freelancer_profiles")
    .upsert(upsertPayload, { onConflict: "user_id" });

  if (upsertErr) {
    return NextResponse.json({ error: upsertErr.message }, { status: 500 });
  }

  // Sync projects (replace owner's project list atomically)
  const { error: delProjErr } = await writeClient
    .from("freelancer_projects")
    .delete()
    .eq("freelancer_user_id", user.id);

  if (delProjErr) {
    return NextResponse.json({ error: delProjErr.message }, { status: 500 });
  }

  if (data.projects.length > 0) {
    const projectInserts = data.projects.map((p, index) => ({
      id: p.id,
      freelancer_user_id: user.id,
      title: p.title,
      description: p.description,
      technologies: p.technologies,
      role: p.role,
      category: p.category,
      client_or_organization: p.clientOrOrganization || null,
      live_url: p.liveUrl || null,
      repository_url: p.repositoryUrl || null,
      screenshots: p.screenshots || [],
      display_order: index,
    }));

    const { error: insProjErr } = await writeClient
      .from("freelancer_projects")
      .insert(projectInserts);

    if (insProjErr) {
      return NextResponse.json({ error: insProjErr.message }, { status: 500 });
    }
  }

  // Keep top-level public.profiles metadata synced (including rich skill-tailoring details)
  const { data: existingMetaRow } = await db
    .from("profiles")
    .select("metadata")
    .eq("id", user.id)
    .maybeSingle();
  const prevMetadata =
    (existingMetaRow?.metadata as Record<string, unknown> | undefined) || {};
  const prevTailoring =
    (prevMetadata.freelancerTailoring as Record<string, unknown> | undefined) || {};

  const projectOutcomesById: Record<string, string> = {};
  for (const p of data.projects) {
    if (p.outcomeImpact?.trim()) {
      projectOutcomesById[p.id] = p.outcomeImpact.trim();
    }
  }

  const nextMetadata = {
    ...prevMetadata,
    freelancerTailoring: {
      ...prevTailoring,
      skillDetails: data.skillDetails || [],
      availabilityStatus: data.availabilityStatus || "Available Now",
      weeklyHours: data.weeklyHours ?? 30,
      preferredProjectTypes: data.preferredProjectTypes || [],
      domainIndustries: data.domainIndustries || [],
      deliveryApproach: data.deliveryApproach || "",
      projectOutcomesById,
    },
  };

  await writeClient
    .from("profiles")
    .update({
      full_name: data.fullName,
      professional_title: data.professionalHeadline || data.currentRoleTitle || null,
      bio: data.shortBio,
      onboarded: nextStatus === "approved",
      metadata: nextMetadata,
      updated_at: nowIso,
    })
    .eq("id", user.id);

  // Return refreshed record with signed URL
  const { data: refreshedRow } = await db
    .from("freelancer_profiles")
    .select("*")
    .eq("user_id", user.id)
    .single();

  const { data: refreshedProjects } = await db
    .from("freelancer_projects")
    .select("*")
    .eq("freelancer_user_id", user.id)
    .order("display_order", { ascending: true });

  const signedResumeUrl = await createResumeSignedUrl(
    db,
    refreshedRow?.resume_path as string | null
  );

  return NextResponse.json({
    profile: mapDbRowsToOnboardingProfile(
      refreshedRow || upsertPayload,
      refreshedProjects || [],
      signedResumeUrl,
      nextMetadata
    ),
  });
}
