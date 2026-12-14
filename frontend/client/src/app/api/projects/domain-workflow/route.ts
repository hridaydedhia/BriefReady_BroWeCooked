import { NextRequest, NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/supabaseServer";
import { DomainWorkflowState, ProjectDomainKey } from "@/types";

export async function POST(req: NextRequest) {
  const auth = await requireAuthenticatedUser(req);
  if (!auth.ok) return auth.response;

  const { user, userClient, adminClient } = auth;
  const db = adminClient || userClient;

  let body: {
    projectId?: string;
    domainSectionOrder?: ProjectDomainKey[];
    domainWorkflows?: Record<string, DomainWorkflowState>;
    summary?: string;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const projectId = String(body.projectId || "");
  if (!projectId || !body.domainWorkflows) {
    return NextResponse.json(
      { error: "projectId and domainWorkflows are required" },
      { status: 400 }
    );
  }

  const { data: projectRow, error: projErr } = await db
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .maybeSingle();

  if (projErr) {
    return NextResponse.json({ error: projErr.message }, { status: 500 });
  }
  if (!projectRow) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const ext = (projectRow.extended_data as Record<string, unknown> | undefined) || {};
  const clientId = projectRow.client_id ? String(projectRow.client_id) : "";
  const freelancerId =
    (projectRow.lead_freelancer_id as string | null) ||
    (ext.selectedFreelancerId as string | undefined) ||
    "";

  if (
    user.role !== "admin" &&
    user.id !== clientId &&
    user.id !== freelancerId
  ) {
    return NextResponse.json(
      { error: "Not authorized to update this project's domain workflow" },
      { status: 403 }
    );
  }

  const nowIso = new Date().toISOString();
  const nextExt = {
    ...ext,
    ...(Array.isArray(body.domainSectionOrder)
      ? { domainSectionOrder: body.domainSectionOrder }
      : {}),
    domainWorkflows: body.domainWorkflows,
  };

  const { error: updErr } = await db
    .from("projects")
    .update({
      extended_data: nextExt,
      updated_at: nowIso,
    })
    .eq("id", projectId);

  if (updErr) {
    return NextResponse.json({ error: updErr.message }, { status: 500 });
  }

  // Notify counterpart user when a domain update/review/feedback is posted
  const targetUserId = user.id === clientId ? freelancerId : clientId;
  if (targetUserId && body.summary) {
    const projectTitle = String(projectRow.title || "Project");
    const targetHref =
      user.id === clientId
        ? `/freelancer/projects/${projectId}`
        : `/client/projects/${projectId}`;
    await db.from("workspace_notifications").insert({
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      user_id: targetUserId,
      type: "progress_logged",
      title: `${projectTitle} · Domain Workflow Update`,
      description: body.summary,
      project_id: projectId,
      project_title: projectTitle,
      action_href: targetHref,
      read: false,
      created_at: nowIso,
    });
  }

  return NextResponse.json({ ok: true });
}
