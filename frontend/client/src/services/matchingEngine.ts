import type {
  ExtractedSkillDemand,
  FreelancerCandidate,
  FreelancerProjectPitch,
  FreelancerSkillDetail,
  MatchedSkillItem,
  Project,
  ProjectMatchEvaluation,
  ProjectSkillAnalysis,
  SkillProficiency,
} from "../types";

interface SkillRule {
  skill: string;
  category: string;
  pattern: RegExp;
  aliases: string[];
  defaultPriority?: "must_have" | "preferred";
}

const SKILL_RULES: readonly SkillRule[] = [
  {
    skill: "Next.js",
    category: "Full-Stack Web",
    pattern: /\bnext\.?js|app router\b/i,
    aliases: ["next.js", "nextjs", "next js", "app router", "react"],
  },
  {
    skill: "React",
    category: "Frontend & Design Systems",
    pattern: /\breact(?:\.?js)?\b/i,
    aliases: ["react", "reactjs", "react.js", "next.js", "nextjs"],
  },
  {
    skill: "TypeScript",
    category: "Full-Stack Web",
    pattern: /\btypescript|\bts\b/i,
    aliases: ["typescript", "ts"],
  },
  {
    skill: "Tailwind CSS",
    category: "Frontend & Design Systems",
    pattern: /\btailwind(?:\s*css)?|shadcn\b/i,
    aliases: ["tailwind", "tailwind css", "tailwindcss", "shadcn/ui", "shadcn"],
  },
  {
    skill: "Design Systems",
    category: "Frontend & Design Systems",
    pattern: /\bdesign\s*system|component\s*librar|ui\s*tokens?|dark[- ]mode|wcag|accessibility|a11y\b/i,
    aliases: [
      "design systems",
      "design system",
      "figma tokens",
      "shadcn/ui",
      "accessibility",
      "wcag aa",
      "component library",
    ],
  },
  {
    skill: "Product & UI/UX Design",
    category: "Product & UI/UX Design",
    pattern: /\bui\/?ux|user\s*experience|wireframe|prototype|prototyping|figma|user\s*flow|easy[- ]to[- ]navigate|navigation\b/i,
    aliases: [
      "product & ui/ux design",
      "product ux",
      "ui/ux",
      "ux",
      "figma",
      "prototyping",
      "user flows",
      "fintech ux",
    ],
  },
  {
    skill: "3D / Motion & WebGL",
    category: "Frontend & Design Systems",
    pattern: /\b3d|three\.?js|webgl|framer\s*motion|interactive\s*animation\b/i,
    aliases: ["3d", "three.js", "threejs", "webgl", "framer motion", "motion", "3d / motion & webgl"],
  },
  {
    skill: "Data Visualization",
    category: "Frontend & Design Systems",
    pattern: /\bchart|graph|dashboard|analytics|projection|cashflow|kpi|recharts|d3\.?js|ledger|csv\s*export\b/i,
    aliases: ["recharts", "d3.js", "d3", "data visualization", "data tables", "analytics"],
  },
  {
    skill: "Node.js",
    category: "Backend & APIs",
    pattern: /\bnode\.?js|express|nestjs\b/i,
    aliases: ["node.js", "nodejs", "node", "express", "nestjs"],
  },
  {
    skill: "Python",
    category: "Backend & APIs",
    pattern: /\bpython|django|flask\b/i,
    aliases: ["python", "fastapi", "django", "flask"],
  },
  {
    skill: "FastAPI",
    category: "Backend & APIs",
    pattern: /\bfastapi\b/i,
    aliases: ["fastapi", "python", "rest api"],
  },
  {
    skill: "PostgreSQL",
    category: "Backend & APIs",
    pattern: /\bpostgres(?:ql)?|sql|relational\s*database|ledger\s*schema\b/i,
    aliases: ["postgresql", "postgres", "sql", "supabase"],
  },
  {
    skill: "Supabase",
    category: "Backend & APIs",
    pattern: /\bsupabase\b/i,
    aliases: ["supabase", "postgresql", "postgres"],
  },
  {
    skill: "GraphQL",
    category: "Backend & APIs",
    pattern: /\bgraphql\b/i,
    aliases: ["graphql", "apollo"],
  },
  {
    skill: "RBAC & Authentication",
    category: "Backend & APIs",
    pattern: /\brbac|role[- ]based|permission|sso|saml|auth(?:entication)?|dual[- ]signoff|approval\s*workflow|audit\b/i,
    aliases: [
      "rbac",
      "rbac & authentication",
      "compliance flows",
      "soc2 ui",
      "supabase",
      "auth",
      "sso",
    ],
  },
  {
    skill: "Stripe & Payments",
    category: "Full-Stack Web",
    pattern: /\bstripe|paypal|payment|checkout|billing|subscription|cart|e-?commerce|store\b/i,
    aliases: ["stripe", "payments", "stripe & payments", "checkout", "e-commerce"],
  },
  {
    skill: "Booking & Scheduling Flows",
    category: "Full-Stack Web",
    pattern: /\bbooking|bookings|reservation|waitlist|appointment|calendar|schedule|itinerar\b/i,
    aliases: [
      "booking",
      "booking & scheduling flows",
      "scheduling",
      "next.js",
      "react",
      "full-stack web",
    ],
  },
  {
    skill: "AI / LLM Integration",
    category: "AI & Data Engineering",
    pattern: /\bllm|openai|gemini|ai\s*workflow|ai\s*agent|rag|vector|embedding|automation\b/i,
    aliases: ["llm integration", "ai / llm integration", "ai", "openai", "gemini", "python"],
  },
  {
    skill: "Mobile & Responsive Web",
    category: "Mobile Apps",
    pattern: /\bmobile|ios|android|react\s*native|flutter|responsive|tablet\b/i,
    aliases: ["mobile", "mobile apps", "react native", "flutter", "responsive", "tailwind css"],
  },
  {
    skill: "Cloud & DevOps",
    category: "Cloud & DevOps",
    pattern: /\baws|docker|kubernetes|ci\/cd|terraform|cloud\s*infra|vercel\b/i,
    aliases: ["aws", "docker", "kubernetes", "cloud & devops", "devops"],
  },
  {
    skill: "FinTech & Compliance",
    category: "FinTech & Compliance",
    pattern: /\bfintech|treasury|compliance|soc2|hipaa|audit\s*export|multi[- ]entity|fx\s*rate|settlement\b/i,
    aliases: ["fintech", "fintech & compliance", "fintech ux", "soc2 ui", "compliance flows"],
  },
];

const KNOWN_EXPLICIT_TECH_TOKENS = [
  "Next.js",
  "React",
  "TypeScript",
  "JavaScript",
  "Tailwind CSS",
  "Node.js",
  "Python",
  "FastAPI",
  "PostgreSQL",
  "Supabase",
  "GraphQL",
  "Figma",
  "Design Systems",
  "AWS",
  "Docker",
  "Stripe",
  "LLM Integration",
  "Vue",
  "Shopify",
  "Webflow",
  "Three.js",
  "Recharts",
  "D3.js",
  "Framer Motion",
  "shadcn/ui",
];

function normalizeToken(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9+.#/\s-]/g, "");
}

function getAliasesForSkill(skill: string): string[] {
  const norm = normalizeToken(skill);
  const rule = SKILL_RULES.find(
    (r) =>
      normalizeToken(r.skill) === norm ||
      r.aliases.some((a) => normalizeToken(a) === norm)
  );
  if (rule) {
    return Array.from(new Set([norm, ...rule.aliases.map(normalizeToken)]));
  }
  return [norm];
}

function skillsMatch(candidateSkill: string, demandedSkill: string): boolean {
  const candNorm = normalizeToken(candidateSkill);
  const demNorm = normalizeToken(demandedSkill);
  if (!candNorm || !demNorm) return false;
  if (candNorm === demNorm) return true;
  if (candNorm.includes(demNorm) || demNorm.includes(candNorm)) return true;

  const demAliases = getAliasesForSkill(demandedSkill);
  if (demAliases.includes(candNorm)) return true;
  const candAliases = getAliasesForSkill(candidateSkill);
  return candAliases.some((a) => demAliases.includes(a));
}

function inferCategoryFromText(text: string, fallbackCategory: string): string[] {
  const categories = new Set<string>();
  const lower = text.toLowerCase();

  if (/\bdesign\s*system|tailwind|shadcn|frontend|ui\s*engineering|css\b/i.test(lower)) {
    categories.add("Frontend & Design Systems");
  }
  if (/\bfull[- ]stack|web\s*app|saas|portal|platform|website|store|e-?commerce|booking\b/i.test(lower)) {
    categories.add("Full-Stack Web");
  }
  if (/\bapi|backend|fastapi|node\.?js|postgres|supabase|database|rbac|auth\b/i.test(lower)) {
    categories.add("Backend & APIs");
  }
  if (/\bai|llm|machine\s*learning|data\s*pipeline|analytics|automation\b/i.test(lower)) {
    categories.add("AI & Data Engineering");
  }
  if (/\bmobile|ios|android|react\s*native|flutter\b/i.test(lower)) {
    categories.add("Mobile Apps");
  }
  if (/\bux|ui\/ux|figma|wireframe|prototype|user\s*flow\b/i.test(lower)) {
    categories.add("Product & UI/UX Design");
  }
  if (/\baws|docker|devops|cloud|infrastructure\b/i.test(lower)) {
    categories.add("Cloud & DevOps");
  }
  if (/\bfintech|treasury|compliance|soc2|hipaa|banking|ledger\b/i.test(lower)) {
    categories.add("FinTech & Compliance");
  }

  if (categories.size === 0) {
    if (fallbackCategory.toLowerCase().includes("design")) {
      categories.add("Frontend & Design Systems");
    } else {
      categories.add("Full-Stack Web");
    }
  }
  return Array.from(categories);
}

function detectIndustry(text: string, category: string): string {
  const combined = `${category} ${text}`.toLowerCase();
  if (/\bfintech|treasury|ledger|cashflow|banking|payment|settlement\b/.test(combined)) {
    return "FinTech & Financial Systems";
  }
  if (/\btravel|trip|itinerary|hotel|tour|booking|destination\b/.test(combined)) {
    return "Travel & Hospitality";
  }
  if (/\be-?commerce|shop|store|cart|checkout|catalog|retail\b/.test(combined)) {
    return "E-Commerce & Retail";
  }
  if (/\bhealth|clinic|patient|medical|hipaa|telehealth\b/.test(combined)) {
    return "Healthcare & Life Sciences";
  }
  if (/\bai|llm|agent|automation|ml\b/.test(combined)) {
    return "AI & Workflow Automation";
  }
  if (/\bsaas|b2b|portal|dashboard|crm|enterprise\b/.test(combined)) {
    return "B2B SaaS & Operations";
  }
  return "Digital Product & Web";
}

/**
 * Performs deep project-requirement analysis for specialist matching & skill tailoring.
 * Examines the original brief, deliverables, technical constraints, confirmed/unclear
 * requirements, and clarification answers.
 */
export function analyzeProjectRequirementsForMatching(
  project: Project,
  extraMustHaveSkills: string[] = []
): ProjectSkillAnalysis {
  const clarifiedText = (project.clarifications || [])
    .map((c) => c.answer || "")
    .filter(Boolean)
    .join(" ");
  const requirementText = (project.requirements || [])
    .map((r) => `${r.title} ${r.description} ${r.supportingQuote || ""} ${r.clarificationAnswer || ""}`)
    .join(" ");
  const deliverableText = (project.expectedDeliverables || []).join(" ");
  const constraintText = (project.technicalConstraints || []).join(" ");
  const checklistText = (project.deliverablesChecklist || [])
    .filter((i) => i.status !== "suggested")
    .map((i) => `${i.title} ${i.description}`)
    .join(" ");

  const fullCorpus = [
    project.title,
    project.category,
    project.originalBriefText,
    project.summary,
    deliverableText,
    constraintText,
    requirementText,
    clarifiedText,
    checklistText,
  ]
    .filter(Boolean)
    .join(" \n ");

  const mustHaveMap = new Map<string, ExtractedSkillDemand>();
  const preferredMap = new Map<string, ExtractedSkillDemand>();

  const addSkillDemand = (
    skill: string,
    priority: "must_have" | "preferred",
    category: string,
    evidence: string
  ) => {
    const key = normalizeToken(skill);
    if (!key) return;
    if (priority === "must_have") {
      preferredMap.delete(key);
      if (!mustHaveMap.has(key)) {
        mustHaveMap.set(key, { skill, priority, category, evidence });
      }
    } else if (!mustHaveMap.has(key) && !preferredMap.has(key)) {
      preferredMap.set(key, { skill, priority, category, evidence });
    }
  };

  // 1. Client-tailored extra must-have skills take top priority
  for (const custom of extraMustHaveSkills) {
    const clean = custom.trim();
    if (!clean) continue;
    addSkillDemand(clean, "must_have", "Client Priority", "Added in your specialist matching criteria");
  }

  // 2. Explicit technical constraints & deliverables become must-have demands
  for (const constraint of project.technicalConstraints || []) {
    const matchedRules = SKILL_RULES.filter((r) => r.pattern.test(constraint));
    if (matchedRules.length > 0) {
      matchedRules.forEach((r) =>
        addSkillDemand(r.skill, "must_have", r.category, `Technical constraint: "${constraint}"`)
      );
    } else {
      for (const token of KNOWN_EXPLICIT_TECH_TOKENS) {
        if (constraint.toLowerCase().includes(token.toLowerCase())) {
          addSkillDemand(token, "must_have", "Technical Constraint", `Constraint: "${constraint}"`);
        }
      }
    }
  }

  for (const deliv of project.expectedDeliverables || []) {
    SKILL_RULES.forEach((r) => {
      if (r.pattern.test(deliv)) {
        addSkillDemand(r.skill, "must_have", r.category, `Expected deliverable: "${deliv}"`);
      }
    });
  }

  // 3. Scan confirmed requirements & brief text
  for (const rule of SKILL_RULES) {
    if (rule.pattern.test(project.originalBriefText) || rule.pattern.test(clarifiedText)) {
      const priority: "must_have" | "preferred" =
        rule.pattern.test(constraintText) || rule.pattern.test(deliverableText) || rule.pattern.test(project.originalBriefText)
          ? "must_have"
          : "preferred";
      addSkillDemand(
        rule.skill,
        priority,
        rule.category,
        clarifiedText && rule.pattern.test(clarifiedText)
          ? "Confirmed via brief & clarification answers"
          : "Extracted from project brief"
      );
    } else if (rule.pattern.test(fullCorpus)) {
      addSkillDemand(rule.skill, "preferred", rule.category, "Inferred from project scope & category");
    }
  }

  // Ensure even simple briefs surface concrete core web/UI skills
  if (mustHaveMap.size === 0 && preferredMap.size === 0) {
    addSkillDemand("React", "must_have", "Full-Stack Web", "Core modern web build capability");
    addSkillDemand(
      "Product & UI/UX Design",
      "preferred",
      "Product & UI/UX Design",
      "Clear information hierarchy and responsive UX"
    );
  }

  // 4. Complexity & experience tiering
  const complexityDrivers: string[] = [];
  if (/\bmulti[- ]entity|consolidated|dual[- ]signoff|rbac|role[- ]based|saml|sso\b/i.test(fullCorpus)) {
    complexityDrivers.push("Multi-role access & approval governance");
  }
  if (/\bfintech|treasury|compliance|soc2|hipaa|audit|settlement\b/i.test(fullCorpus)) {
    complexityDrivers.push("Regulated / audit-grade data integrity");
  }
  if (/\b3d|webgl|three\.?js|interactive\s*animation\b/i.test(fullCorpus)) {
    complexityDrivers.push("Interactive 3D / motion engineering");
  }
  if (/\bstripe|payment|checkout|booking|waitlist|real[- ]time|projection|chart\b/i.test(fullCorpus)) {
    complexityDrivers.push("Transactional workflows or data visualization");
  }
  if ((project.expectedDeliverables?.length || 0) >= 4 || (project.requirements?.length || 0) >= 5) {
    complexityDrivers.push("Multi-deliverable phased execution");
  }

  const complexityTier: ProjectSkillAnalysis["complexityTier"] =
    complexityDrivers.length >= 3 || /\benterprise|soc2|hipaa|multi[- ]entity|dual[- ]signoff\b/i.test(fullCorpus)
      ? "Enterprise / Regulated"
      : complexityDrivers.length >= 1 || (project.requirements?.length || 0) >= 3
        ? "Multi-Module"
        : "Focused";

  const recommendedMinYears =
    complexityTier === "Enterprise / Regulated" ? 5 : complexityTier === "Multi-Module" ? 3 : 1;

  const targetDomains = inferCategoryFromText(fullCorpus, project.category || "");
  const targetIndustry = detectIndustry(fullCorpus, project.category || "");

  const mustHaveSkills = Array.from(mustHaveMap.values());
  const preferredSkills = Array.from(preferredMap.values());
  const topNames = [...mustHaveSkills, ...preferredSkills].slice(0, 4).map((s) => s.skill);

  const suitabilitySummary = `${complexityTier} ${targetIndustry} scope requiring ${recommendedMinYears}+ yrs experience${
    topNames.length > 0 ? ` and proven strength in ${topNames.join(", ")}` : ""
  }.`;

  return {
    projectId: project.id,
    mustHaveSkills,
    preferredSkills,
    targetDomains,
    targetIndustry,
    complexityTier,
    recommendedMinYears,
    complexityDrivers,
    suitabilitySummary,
  };
}

function proficiencyMultiplier(level?: SkillProficiency): number {
  if (level === "Expert") return 1.15;
  if (level === "Advanced") return 1.05;
  if (level === "Intermediate") return 0.92;
  return 1.0;
}

/**
 * Evaluates how well a freelancer matches a specific project across skills,
 * domain/portfolio evidence, experience, and readiness/tailoring.
 */
export function scoreFreelancerForProject(
  freelancer: FreelancerCandidate,
  project: Project,
  precomputedAnalysis?: ProjectSkillAnalysis,
  extraMustHaveSkills: string[] = []
): ProjectMatchEvaluation {
  const analysis =
    precomputedAnalysis || analyzeProjectRequirementsForMatching(project, extraMustHaveSkills);

  const detailByNorm = new Map<string, FreelancerSkillDetail>();
  for (const d of freelancer.skillDetails || []) {
    detailByNorm.set(normalizeToken(d.name), d);
  }

  const portfolioTechs = new Set<string>();
  for (const proj of freelancer.portfolioProjects || []) {
    for (const tech of proj.technologies || []) {
      portfolioTechs.add(tech);
    }
  }

  const tailoredPitch: FreelancerProjectPitch | undefined =
    freelancer.tailoredProjectPitches?.[project.id];

  const allDemanded = [...analysis.mustHaveSkills, ...analysis.preferredSkills];
  const matchedSkills: MatchedSkillItem[] = [];
  const missingSkills: { skill: string; priority: "must_have" | "preferred" }[] = [];

  let weightedMatched = 0;
  let totalDemandWeight = 0;

  for (const demand of allDemanded) {
    const weight = demand.priority === "must_have" ? 2.0 : 1.0;
    totalDemandWeight += weight;

    const matchedProfileSkill = freelancer.skills.find((s) => skillsMatch(s, demand.skill));
    const matchedPortfolioTech = Array.from(portfolioTechs).find((t) =>
      skillsMatch(t, demand.skill)
    );
    const matchedPitchSkill = tailoredPitch?.highlightedSkills.find((s) =>
      skillsMatch(s, demand.skill)
    );
    const headlineHit =
      skillsMatch(freelancer.title || "", demand.skill) ||
      (freelancer.skillCategories || []).some((c) => skillsMatch(c, demand.skill));

    if (matchedProfileSkill || matchedPortfolioTech || matchedPitchSkill || headlineHit) {
      const detail =
        (matchedProfileSkill && detailByNorm.get(normalizeToken(matchedProfileSkill))) ||
        detailByNorm.get(normalizeToken(demand.skill));

      const source: MatchedSkillItem["source"] = matchedPitchSkill
        ? "pitch"
        : matchedProfileSkill
          ? "profile"
          : matchedPortfolioTech
            ? "portfolio"
            : "headline";

      const mult = proficiencyMultiplier(detail?.level);
      const portfolioEvidenceBoost = matchedPortfolioTech ? 1.08 : 1.0;
      const sourceFactor = source === "headline" && !matchedProfileSkill && !matchedPortfolioTech ? 0.78 : 1.0;

      weightedMatched += Math.min(weight * 1.15, weight * mult * portfolioEvidenceBoost * sourceFactor);
      matchedSkills.push({
        skill: demand.skill,
        priority: demand.priority,
        source,
        proficiency: detail?.level,
        years: detail?.years,
      });
    } else {
      missingSkills.push({ skill: demand.skill, priority: demand.priority });
    }
  }

  const rawSkillRatio = totalDemandWeight > 0 ? weightedMatched / totalDemandWeight : 0.65;
  const skillFit = Math.min(100, Math.round(rawSkillRatio * 100));

  const matchedNamesNorm = new Set(matchedSkills.map((m) => normalizeToken(m.skill)));
  const bonusSkills = freelancer.skills
    .filter((s) => !matchedNamesNorm.has(normalizeToken(s)))
    .slice(0, 6);

  // 2. Domain & Portfolio Suitability (0-100)
  const relevantPortfolioProjects: ProjectMatchEvaluation["relevantPortfolioProjects"] = [];
  for (const p of freelancer.portfolioProjects || []) {
    const matchedTechs = (p.technologies || []).filter((t) =>
      allDemanded.some((d) => skillsMatch(t, d.skill))
    );
    const catHit =
      analysis.targetDomains.some((d) =>
        p.category.toLowerCase().includes(d.split(" ")[0].toLowerCase())
      ) ||
      p.category.toLowerCase().includes((project.category || "").split(" ")[0].toLowerCase()) ||
      analysis.targetIndustry
        .toLowerCase()
        .split(/\s+/)
        .some((w) => w.length > 3 && `${p.title} ${p.description} ${p.category}`.toLowerCase().includes(w));

    if (matchedTechs.length > 0 || catHit) {
      relevantPortfolioProjects.push({
        id: p.id,
        title: p.title,
        category: p.category,
        matchedTechnologies: matchedTechs,
        outcomeImpact: p.outcomeImpact,
      });
    }
  }

  const domainOverlapCount = (freelancer.skillCategories || []).filter((c) =>
    analysis.targetDomains.includes(c)
  ).length;
  const domainCoverage =
    analysis.targetDomains.length > 0
      ? domainOverlapCount / analysis.targetDomains.length
      : 0.5;
  const industryMatch = (freelancer.domainIndustries || []).some((ind) =>
    analysis.targetIndustry.toLowerCase().includes(ind.toLowerCase().split(" ")[0])
  );
  const portfolioScore = Math.min(45, relevantPortfolioProjects.length * 22);
  const domainScore = Math.round(domainCoverage * 40) + (industryMatch ? 15 : 0);
  const domainAndPortfolioFit = Math.min(100, Math.max(20, portfolioScore + domainScore));

  // 3. Experience & Track Record (0-100)
  const years = freelancer.yearsOfExperience ?? 0;
  const yearsRatio =
    analysis.recommendedMinYears > 0
      ? Math.min(1.2, years / analysis.recommendedMinYears)
      : 1;
  const yearsScore = Math.round(Math.min(45, yearsRatio * 38));
  const verifiedScore =
    freelancer.profileStatus === "approved"
      ? 25
      : freelancer.profileStatus === "pending_review"
        ? 14
        : 8;
  const deliveryScore =
    freelancer.projectsCompleted > 0
      ? Math.min(30, Math.round((freelancer.completionRatio / 100) * 20) + Math.min(10, freelancer.projectsCompleted))
      : 12; // New registered freelancers get a neutral baseline instead of inflated scores
  const experienceFit = Math.min(100, yearsScore + verifiedScore + deliveryScore);

  // 4. Readiness, Availability & Tailoring (0-100)
  let readiness = 40;
  if (freelancer.availabilityStatus === "Available Now" || /immediately|available/i.test(freelancer.availability || "")) {
    readiness += 22;
  } else if (freelancer.availabilityStatus === "Available in 1-2 Weeks") {
    readiness += 15;
  } else {
    readiness += 8;
  }
  if ((freelancer.weeklyHours || 0) >= 25) readiness += 8;
  if (freelancer.resumeFilename) readiness += 10;
  if (freelancer.githubUrl || freelancer.portfolioUrl || freelancer.linkedinUrl) readiness += 10;
  if (tailoredPitch) readiness += 15;
  const readinessAndAvailability = Math.min(100, readiness);

  // Weighted composite score
  const overallScore = Math.min(
    99,
    Math.max(
      28,
      Math.round(
        skillFit * 0.44 +
          domainAndPortfolioFit * 0.24 +
          experienceFit * 0.19 +
          readinessAndAvailability * 0.13
      )
    )
  );

  const suitabilityVerdict: ProjectMatchEvaluation["suitabilityVerdict"] =
    overallScore >= 82 && matchedSkills.some((m) => m.priority === "must_have")
      ? "Strong Specialist Match"
      : overallScore >= 65
        ? "Good Skill Fit"
        : matchedSkills.length > 0
          ? "Partial Fit — Verify Gaps"
          : "Generalist Candidate";

  // Meaningful, specific match explanation grounded in real matched skills, portfolio & gaps
  const mustHaveTotal = analysis.mustHaveSkills.length;
  const mustHaveMatchedCount = matchedSkills.filter((m) => m.priority === "must_have").length;
  const matchedLabels = matchedSkills
    .slice(0, 4)
    .map((m) => (m.proficiency ? `${m.skill} (${m.proficiency})` : m.skill));
  const missingMustLabels = missingSkills
    .filter((m) => m.priority === "must_have")
    .slice(0, 2)
    .map((m) => m.skill);

  const explanationParts: string[] = [];
  if (mustHaveTotal > 0) {
    explanationParts.push(
      `Matches ${mustHaveMatchedCount}/${mustHaveTotal} core project skills${
        matchedLabels.length > 0 ? ` (${matchedLabels.join(", ")})` : ""
      }`
    );
  } else if (matchedLabels.length > 0) {
    explanationParts.push(`Aligned on ${matchedLabels.join(", ")}`);
  } else {
    explanationParts.push(`Generalist profile (${freelancer.title})`);
  }

  if (relevantPortfolioProjects.length > 0) {
    explanationParts.push(
      `with ${relevantPortfolioProjects.length} relevant portfolio project${
        relevantPortfolioProjects.length > 1 ? "s" : ""
      } (${relevantPortfolioProjects[0].title})`
    );
  } else if (years > 0) {
    explanationParts.push(`with ${years} yrs experience`);
  }

  if (tailoredPitch) {
    explanationParts.push("and submitted a skill-tailored pitch for this brief");
  }

  let matchExplanation = `${explanationParts.join(" ")}.`;
  if (missingMustLabels.length > 0) {
    matchExplanation += ` Gap to verify: ${missingMustLabels.join(", ")}.`;
  }

  const matchHighlights: string[] = [];
  if (matchedSkills.length > 0) {
    matchHighlights.push(
      `Skill alignment: ${matchedSkills
        .slice(0, 4)
        .map((m) => `${m.skill}${m.proficiency ? ` · ${m.proficiency}` : ""}`)
        .join(", ")}`
    );
  }
  if (relevantPortfolioProjects.length > 0) {
    const first = relevantPortfolioProjects[0];
    matchHighlights.push(
      `Portfolio proof: "${first.title}"${first.outcomeImpact ? ` (${first.outcomeImpact})` : ""}`
    );
  }
  if (years >= analysis.recommendedMinYears) {
    matchHighlights.push(
      `Experience meets ${analysis.complexityTier} tier (${years} yrs vs ${analysis.recommendedMinYears}+ yrs recommended)`
    );
  } else {
    matchHighlights.push(
      `Experience: ${years} yrs (${analysis.recommendedMinYears}+ yrs recommended for ${analysis.complexityTier} scope)`
    );
  }
  if (tailoredPitch) {
    matchHighlights.push("Includes freelancer-authored tailored approach for this project");
  }
  if (missingMustLabels.length > 0) {
    matchHighlights.push(`Verify gap: ${missingMustLabels.join(", ")} not explicitly listed`);
  }

  return {
    overallScore,
    suitabilityVerdict,
    dimensions: {
      skillFit,
      domainAndPortfolioFit,
      experienceFit,
      readinessAndAvailability,
    },
    matchedSkills,
    missingSkills,
    bonusSkills,
    relevantPortfolioProjects,
    matchExplanation,
    matchHighlights,
    isFreelancerTailored: Boolean(tailoredPitch),
    tailoredPitch,
  };
}

/**
 * Evaluates and ranks a list of freelancers for a specific project, hydrating
 * `matchScore`, `matchExplanation`, `matchEvaluation`, and `tailoredProposal`.
 */
export function evaluateAndRankFreelancersForProject(
  freelancers: FreelancerCandidate[],
  project?: Project,
  extraMustHaveSkills: string[] = []
): {
  analysis: ProjectSkillAnalysis | null;
  candidates: FreelancerCandidate[];
} {
  if (!project) {
    return { analysis: null, candidates: freelancers };
  }

  const analysis = analyzeProjectRequirementsForMatching(project, extraMustHaveSkills);

  const evaluated = freelancers.map((f) => {
    const evaluation = scoreFreelancerForProject(f, project, analysis, extraMustHaveSkills);
    const pitch = evaluation.tailoredPitch;

    return {
      ...f,
      matchScore: evaluation.overallScore,
      matchExplanation: evaluation.matchExplanation,
      matchEvaluation: evaluation,
      tailoredProposal: pitch
        ? {
            summary: pitch.pitchSummary,
            proposedApproach: pitch.proposedApproach,
            estimatedTimeline: pitch.estimatedTimeline,
            firstMilestoneFocus: pitch.firstMilestoneFocus,
            isFreelancerTailored: true,
            highlightedSkills: pitch.highlightedSkills,
          }
        : {
            ...f.tailoredProposal,
            summary:
              f.deliveryApproach ||
              f.tailoredProposal?.summary ||
              f.shortIntro,
            proposedApproach:
              evaluation.matchedSkills.length > 0
                ? [
                    `Apply ${evaluation.matchedSkills
                      .slice(0, 3)
                      .map((m) => m.skill)
                      .join(" & ")} to confirmed brief deliverables`,
                    ...(project.expectedDeliverables.slice(0, 2).map((d) => `Deliver: ${d}`)),
                  ]
                : f.tailoredProposal?.proposedApproach || [
                    "Confirm project requirements & scope",
                    "Deliver milestone-gated previews",
                  ],
            firstMilestoneFocus:
              project.expectedDeliverables[0] ||
              f.tailoredProposal?.firstMilestoneFocus ||
              "Confirmed brief architecture & initial prototype",
            isFreelancerTailored: false,
            highlightedSkills: evaluation.matchedSkills.map((m) => m.skill),
          },
    };
  });

  evaluated.sort((a, b) => {
    const scoreDiff = b.matchScore - a.matchScore;
    if (scoreDiff !== 0) return scoreDiff;
    const tailoredDiff =
      Number(Boolean(b.matchEvaluation?.isFreelancerTailored)) -
      Number(Boolean(a.matchEvaluation?.isFreelancerTailored));
    if (tailoredDiff !== 0) return tailoredDiff;
    return (b.yearsOfExperience ?? 0) - (a.yearsOfExperience ?? 0);
  });

  return { analysis, candidates: evaluated };
}
