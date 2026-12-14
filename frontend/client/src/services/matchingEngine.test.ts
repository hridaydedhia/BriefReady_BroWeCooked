import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzeProjectRequirementsForMatching,
  evaluateAndRankFreelancersForProject,
  scoreFreelancerForProject,
} from "./matchingEngine";
import type { FreelancerCandidate, Project } from "../types";

function makeFinTechProject(): Project {
  return {
    id: "proj-fintech",
    title: "Northstar Treasury Portal",
    category: "Web Application · FinTech SaaS",
    status: "matching",
    createdAt: "2026-12-01T00:00:00Z",
    updatedAt: "2026-12-01T00:00:00Z",
    targetStartDate: "2026-12-15",
    targetEndDate: "2027-01-30",
    cadence: "Weekly milestone review",
    originalBriefText:
      "We need a dark-mode B2B treasury portal built in Next.js and TypeScript with 90-day cashflow projection charts, dual-signoff approval workflow, and role-based permissions.",
    summary:
      "Multi-entity B2B treasury portal with Next.js, TypeScript, cashflow charts, and dual-signoff RBAC.",
    expectedDeliverables: [
      "Next.js + TypeScript treasury UI",
      "90-day cashflow projection visualization",
      "Dual-signoff approval workflow",
    ],
    technicalConstraints: ["Next.js App Router & TypeScript", "WCAG AA dark-mode contrast"],
    references: [],
    attachments: [],
    clarityScore: 86,
    isMockedAiAnalysis: true,
    requirements: [
      {
        id: "req-1",
        title: "Next.js & TypeScript Frontend",
        description: "Dark-mode treasury portal",
        category: "confirmed",
        supportingQuote: "built in Next.js and TypeScript",
        domainTag: "Architecture",
      },
      {
        id: "req-2",
        title: "RBAC & Dual Signoff",
        description: "Role-based permissions and dual approval",
        category: "confirmed",
        supportingQuote: "dual-signoff approval workflow",
        domainTag: "Compliance",
      },
    ],
    clarifications: [],
    shortlistedFreelancerIds: [],
    teamRoster: [],
    milestones: [],
    scopeChangeRequests: [],
  };
}

function makeCandidate(overrides: Partial<FreelancerCandidate>): FreelancerCandidate {
  return {
    id: "cand-base",
    name: "Base Candidate",
    title: "Full-Stack Engineer",
    avatarColor: "from-indigo-400 to-violet-500",
    location: "Remote",
    timezone: "UTC",
    skills: [],
    skillCategories: [],
    rating: 0,
    ratingCount: 0,
    completionRatio: 100,
    projectsCompleted: 0,
    shortIntro: "Software builder",
    availability: "Available Now",
    availabilityStatus: "Available Now",
    weeklyHours: 30,
    responseTime: "Verified Specialist",
    matchScore: 70,
    matchExplanation: "",
    profileStatus: "approved",
    yearsOfExperience: 4,
    tailoredProposal: {
      summary: "Ready to collaborate",
      proposedApproach: [],
      estimatedTimeline: "4 weeks",
      firstMilestoneFocus: "Phase 1 foundation",
    },
    invitationStatus: "pending",
    ...overrides,
  };
}

test("1. Deep project-requirement analysis extracts skills, industry, and enterprise complexity", () => {
  const project = makeFinTechProject();
  const analysis = analyzeProjectRequirementsForMatching(project, ["PostgreSQL"]);

  const mustSkills = analysis.mustHaveSkills.map((s) => s.skill);
  assert.ok(mustSkills.includes("Next.js"));
  assert.ok(mustSkills.includes("TypeScript"));
  assert.ok(mustSkills.includes("PostgreSQL"), "Includes client-tailored priority skill");
  assert.equal(analysis.targetIndustry, "FinTech & Financial Systems");
  assert.equal(analysis.complexityTier, "Enterprise / Regulated");
  assert.equal(analysis.recommendedMinYears, 5);
  assert.ok(analysis.complexityDrivers.length >= 2);
});

test("2. Specialist with matching skills, FinTech portfolio, and tailored pitch outranks generalist", () => {
  const project = makeFinTechProject();

  const specialist = makeCandidate({
    id: "fl-spec",
    name: "Marcus Lindqvist",
    title: "Principal Next.js & FinTech Engineer",
    skills: ["Next.js", "TypeScript", "Recharts", "RBAC", "Design Systems"],
    skillCategories: ["Full-Stack Web", "FinTech & Compliance", "Frontend & Design Systems"],
    skillDetails: [
      { name: "Next.js", level: "Expert", years: 6, isPrimary: true },
      { name: "TypeScript", level: "Expert", years: 6, isPrimary: true },
      { name: "Recharts", level: "Advanced", years: 4 },
    ],
    domainIndustries: ["FinTech & Financial Systems"],
    yearsOfExperience: 7,
    projectsCompleted: 8,
    resumeFilename: "marcus-cv.pdf",
    githubUrl: "https://github.com/marcus",
    portfolioProjects: [
      {
        id: "fp-1",
        title: "EuroTreasury Multi-Entity Ledger",
        description: "Built consolidated treasury dashboard with dual-signoff approvals.",
        technologies: ["Next.js", "TypeScript", "Recharts", "RBAC"],
        role: "Lead Engineer",
        category: "SaaS Platform",
        outcomeImpact: "Cut settlement review time by 45%",
        screenshots: [],
      },
    ],
    tailoredProjectPitches: {
      [project.id]: {
        projectId: project.id,
        pitchSummary: "Delivered 3 multi-entity treasury portals with Next.js + dual signoff.",
        highlightedSkills: ["Next.js", "TypeScript", "RBAC"],
        relevantPortfolioIds: ["fp-1"],
        proposedApproach: ["Lock dual-signoff schema in Phase 1"],
        estimatedTimeline: "5 weeks",
        firstMilestoneFocus: "Entity switcher & treasury overview",
        submittedAt: "2026-12-02T00:00:00Z",
      },
    },
  });

  const generalist = makeCandidate({
    id: "fl-gen",
    name: "Alex Rivera",
    title: "WordPress & Marketing Site Developer",
    skills: ["WordPress", "PHP", "CSS"],
    skillCategories: ["Full-Stack Web"],
    yearsOfExperience: 2,
    profileStatus: "pending_review",
  });

  const { candidates } = evaluateAndRankFreelancersForProject(
    [generalist, specialist],
    project
  );

  assert.equal(candidates[0].id, "fl-spec");
  assert.ok(candidates[0].matchScore > candidates[1].matchScore + 20);
  assert.equal(candidates[0].matchEvaluation?.isFreelancerTailored, true);
  assert.equal(candidates[0].matchEvaluation?.suitabilityVerdict, "Strong Specialist Match");
  assert.ok(
    candidates[0].matchExplanation.includes("Next.js") &&
      candidates[0].matchExplanation.includes("EuroTreasury Multi-Entity Ledger")
  );
  assert.ok(
    (candidates[1].matchEvaluation?.missingSkills.length || 0) > 0,
    "Generalist should surface honest skill gaps"
  );
});

test("3. Skill matching handles aliases and surfaces missing must-have gaps transparently", () => {
  const project = makeFinTechProject();
  const analysis = analyzeProjectRequirementsForMatching(project, ["Stripe"]);
  const partialCand = makeCandidate({
    id: "fl-partial",
    skills: ["Nextjs", "TS", "Tailwind"],
    yearsOfExperience: 3,
  });

  const evaluation = scoreFreelancerForProject(partialCand, project, analysis, ["Stripe"]);
  const matchedNames = evaluation.matchedSkills.map((m) => m.skill);
  const missingNames = evaluation.missingSkills.map((m) => m.skill);

  assert.ok(matchedNames.includes("Next.js"), "Alias Nextjs should match Next.js");
  assert.ok(matchedNames.includes("TypeScript"), "Alias TS should match TypeScript");
  assert.ok(missingNames.includes("Stripe & Payments") || missingNames.includes("Stripe"));
});
