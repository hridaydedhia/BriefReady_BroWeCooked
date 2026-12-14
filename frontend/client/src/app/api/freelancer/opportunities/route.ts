import { NextRequest, NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/supabaseServer";
import {
  analyzeProjectRequirementsForMatching,
  scoreFreelancerForProject,
} from "@/services/matchingEngine";
import {
  FreelancerCandidate,
  FreelancerProjectExperience,
  FreelancerProjectPitch,
  FreelancerSkillDetail,
  Project,
  ProjectMatchEvaluation,
  ProjectSkillAnalysis,
} from "@/types";

export interface FreelancerOpportunityItem {
  project: Project;
  analysis: ProjectSkillAnalysis;
  evaluation: ProjectMatchEvaluation;
  isShortlisted: boolean;
  existingPitch?: FreelancerProjectPitch;
}

export async function GET(req: NextRequest) {
  const auth = await requireAuthenticatedUser(req);
  if (!auth.ok) return auth.response;

  const { user, userClient, adminClient } = auth;
  if (user.role !== "freelancer" && user.role !== "admin") {
    return NextResponse.json(
      { error: "Only freelancer accounts can browse matched project opportunities" },
      { status: 403 }
    );
  }

  const db = adminClient || userClient;

  // Fetch freelancer's own rich profile
  const [{ data: baseProf }, { data: fpRow }, { data: fpProjects }, { data: openProjects }] =
    await Promise.all([
      db.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      db.from("freelancer_profiles").select("*").eq("user_id", user.id).maybeSingle(),
      db
        .from("freelancer_projects")
        .select("*")
        .eq("freelancer_user_id", user.id)
        .order("display_order", { ascending: true }),
      db
        .from("projects")
        .select("*")
        .eq("is_demo", false)
        .in("status", ["brief_analysis", "clarification_needed", "matching"])
        .order("updated_at", { ascending: false })
        .limit(30),
    ]);

  const meta = (baseProf?.metadata as Record<string, unknown> | undefined) || {};
  const tailoring =
    (meta.freelancerTailoring as Record<string, unknown> | undefined) || {};
  const outcomesById =
    (tailoring.projectOutcomesById as Record<string, string> | undefined) || {};
  const pitches =
    (tailoring.tailoredProjectPitches as Record<string, FreelancerProjectPitch> | undefined) ||
    {};

  const portfolioProjects: FreelancerProjectExperience[] = (
    (fpProjects as Record<string, unknown>[]) || []
  ).map((p) => {
    const pid = String(p.id);
    return {
      id: pid,
      title: String(p.title || ""),
      description: String(p.description || ""),
      technologies: Array.isArray(p.technologies) ? p.technologies.map(String) : [],
      role: String(p.role || ""),
      category: String(p.category || ""),
      clientOrOrganization: p.client_or_organization
        ? String(p.client_or_organization)
        : "",
      outcomeImpact: outcomesById[pid] || "",
      liveUrl: p.live_url ? String(p.live_url) : "",
      repositoryUrl: p.repository_url ? String(p.repository_url) : "",
      screenshots: [],
    };
  });

  const skills = Array.isArray(fpRow?.skills) ? fpRow.skills.map(String) : [];
  const skillCategories = Array.isArray(fpRow?.skill_categories)
    ? fpRow.skill_categories.map(String)
    : [];

  const selfCandidate: FreelancerCandidate = {
    id: user.id,
    name: String(fpRow?.full_name || user.fullName),
    email: String(fpRow?.contact_email || user.email),
    title: String(
      fpRow?.professional_headline ||
        fpRow?.current_role_title ||
        user.professionalTitle ||
        "Freelancer"
    ),
    avatarColor: String(baseProf?.avatar_color || "from-indigo-400 to-violet-500"),
    location: "Remote",
    timezone: String(baseProf?.timezone || "UTC"),
    skills: skills.length > 0 ? skills : skillCategories,
    skillCategories,
    skillDetails: Array.isArray(tailoring.skillDetails)
      ? (tailoring.skillDetails as FreelancerSkillDetail[])
      : undefined,
    rating: 0,
    ratingCount: 0,
    completionRatio: 100,
    projectsCompleted: 0,
    shortIntro: String(fpRow?.short_bio || user.bio || ""),
    availability: String(tailoring.availabilityStatus || "Available Now"),
    availabilityStatus:
      (tailoring.availabilityStatus as FreelancerCandidate["availabilityStatus"]) ||
      "Available Now",
    weeklyHours:
      typeof tailoring.weeklyHours === "number" ? tailoring.weeklyHours : 30,
    preferredProjectTypes: Array.isArray(tailoring.preferredProjectTypes)
      ? tailoring.preferredProjectTypes.map(String)
      : [],
    domainIndustries: Array.isArray(tailoring.domainIndustries)
      ? tailoring.domainIndustries.map(String)
      : [],
    deliveryApproach:
      typeof tailoring.deliveryApproach === "string" ? tailoring.deliveryApproach : "",
    tailoredProjectPitches: pitches,
    responseTime: "Active",
    matchScore: 0,
    matchExplanation: "",
    profileStatus:
      (fpRow?.status as FreelancerCandidate["profileStatus"]) || "registered",
    yearsOfExperience: Number(fpRow?.years_of_experience ?? 0),
    portfolioProjects,
    tailoredProposal: {
      summary: String(fpRow?.short_bio || ""),
      proposedApproach: [],
      estimatedTimeline: "Flexible",
      firstMilestoneFocus: "Architecture & confirmed brief foundation",
    },
    invitationStatus: "pending",
  };

  const rows = (openProjects as Record<string, unknown>[]) || [];
  const opportunities: FreelancerOpportunityItem[] = [];

  for (const row of rows) {
    const ext = (row.extended_data as Record<string, unknown> | undefined) || {};
    const leadId = row.lead_freelancer_id ? String(row.lead_freelancer_id) : "";
    const appStatus = String(ext.appointmentStatus || "none");
    // Skip projects already appointed and approved by someone else
    if (leadId && leadId !== user.id && appStatus === "approved") {
      continue;
    }

    const pid = String(row.id);
    const shortlistedIds = Array.isArray(ext.shortlistedFreelancerIds)
      ? ext.shortlistedFreelancerIds.map(String)
      : [];

    const mappedProject: Project = {
      id: pid,
      title: String(row.title || "Untitled Project"),
      category: String(row.category || "Web Application"),
      status: row.status as Project["status"],
      clientId: row.client_id ? String(row.client_id) : undefined,
      clientName: row.client_name ? String(row.client_name) : "Client",
      clientCompany: row.client_company ? String(row.client_company) : undefined,
      createdAt: String(row.created_at || new Date().toISOString()),
      updatedAt: String(row.updated_at || new Date().toISOString()),
      targetStartDate: String(row.target_start_date || ""),
      targetEndDate: String(row.target_end_date || ""),
      cadence: String(row.cadence || "Weekly milestone review"),
      originalBriefText: String(row.original_brief_text || ""),
      summary: String(row.summary || ""),
      expectedDeliverables: Array.isArray(ext.expectedDeliverables)
        ? ext.expectedDeliverables.map(String)
        : [],
      technicalConstraints: Array.isArray(ext.technicalConstraints)
        ? ext.technicalConstraints.map(String)
        : [],
      references: [],
      attachments: [],
      clarityScore: Number(row.clarity_score ?? 75),
      isMockedAiAnalysis: Boolean(ext.isMockedAiAnalysis),
      requirements: Array.isArray(ext.requirements)
        ? (ext.requirements as Project["requirements"])
        : [],
      clarifications: Array.isArray(ext.clarifications)
        ? (ext.clarifications as Project["clarifications"])
        : [],
      deliverablesChecklist: Array.isArray(ext.deliverablesChecklist)
        ? (ext.deliverablesChecklist as Project["deliverablesChecklist"])
        : [],
      shortlistedFreelancerIds: shortlistedIds,
      teamRoster: [],
      milestones: [],
      scopeChangeRequests: [],
    };

    const analysis = analyzeProjectRequirementsForMatching(mappedProject);
    const evaluation = scoreFreelancerForProject(selfCandidate, mappedProject, analysis);

    opportunities.push({
      project: mappedProject,
      analysis,
      evaluation,
      isShortlisted: shortlistedIds.includes(user.id),
      existingPitch: pitches[pid],
    });
  }

  opportunities.sort((a, b) => b.evaluation.overallScore - a.evaluation.overallScore);

  return NextResponse.json({
    opportunities,
    candidateProfile: selfCandidate,
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuthenticatedUser(req);
  if (!auth.ok) return auth.response;

  const { user, userClient, adminClient } = auth;
  if (user.role !== "freelancer" && user.role !== "admin") {
    return NextResponse.json(
      { error: "Only freelancer accounts can submit tailored project pitches" },
      { status: 403 }
    );
  }

  let body: {
    projectId?: string;
    pitchSummary?: string;
    highlightedSkills?: string[];
    relevantPortfolioIds?: string[];
    proposedApproach?: string[];
    estimatedTimeline?: string;
    firstMilestoneFocus?: string;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const projectId = String(body.projectId || "").trim();
  const pitchSummary = String(body.pitchSummary || "").trim();
  if (!projectId || pitchSummary.length < 15) {
    return NextResponse.json(
      { error: "projectId and a pitch summary (15+ characters) are required" },
      { status: 400 }
    );
  }

  const nowIso = new Date().toISOString();
  const pitch: FreelancerProjectPitch = {
    projectId,
    pitchSummary,
    highlightedSkills: Array.isArray(body.highlightedSkills)
      ? body.highlightedSkills.map(String).filter(Boolean).slice(0, 10)
      : [],
    relevantPortfolioIds: Array.isArray(body.relevantPortfolioIds)
      ? body.relevantPortfolioIds.map(String).filter(Boolean).slice(0, 6)
      : [],
    proposedApproach: Array.isArray(body.proposedApproach)
      ? body.proposedApproach.map(String).filter(Boolean).slice(0, 6)
      : [],
    estimatedTimeline: String(body.estimatedTimeline || "Flexible sprint cadence").trim(),
    firstMilestoneFocus: String(
      body.firstMilestoneFocus || "Architecture & confirmed brief foundation"
    ).trim(),
    submittedAt: nowIso,
  };

  const db = adminClient || userClient;
  const { data: profRow, error: profErr } = await db
    .from("profiles")
    .select("metadata")
    .eq("id", user.id)
    .maybeSingle();

  if (profErr) {
    return NextResponse.json({ error: profErr.message }, { status: 500 });
  }

  const prevMeta = (profRow?.metadata as Record<string, unknown> | undefined) || {};
  const prevTailoring =
    (prevMeta.freelancerTailoring as Record<string, unknown> | undefined) || {};
  const prevPitches =
    (prevTailoring.tailoredProjectPitches as Record<string, FreelancerProjectPitch> | undefined) ||
    {};

  const nextMeta = {
    ...prevMeta,
    freelancerTailoring: {
      ...prevTailoring,
      tailoredProjectPitches: {
        ...prevPitches,
        [projectId]: pitch,
      },
    },
  };

  const { error: updErr } = await db
    .from("profiles")
    .update({
      metadata: nextMeta,
      updated_at: nowIso,
    })
    .eq("id", user.id);

  if (updErr) {
    return NextResponse.json({ error: updErr.message }, { status: 500 });
  }

  // Notify client if project exists and adminClient is available
  if (adminClient) {
    const { data: projRow } = await adminClient
      .from("projects")
      .select("id, title, client_id")
      .eq("id", projectId)
      .maybeSingle();

    if (projRow?.client_id) {
      await adminClient.from("workspace_notifications").insert({
        id: `notif-pitch-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        user_id: String(projRow.client_id),
        type: "proposal_received",
        title: `${user.fullName} submitted a skill-tailored pitch`,
        description: `Tailored approach for "${String(projRow.title || "your project")}" highlighting ${
          pitch.highlightedSkills.slice(0, 3).join(", ") || "matching skills"
        }.`,
        project_id: projectId,
        project_title: String(projRow.title || ""),
        read: false,
        action_href: `/projects/${projectId}/matching`,
        created_at: nowIso,
      });
    }
  }

  return NextResponse.json({ pitch });
}
