import assert from "node:assert/strict";
import test from "node:test";
import {
  buildAggregateParticleItems,
  buildParticleChartItemsFromProject,
  computeDomainMetrics,
  detectDomainMismatch,
  detectProjectDiscipline,
  getEffectiveDomainWorkflows,
  resolveProjectDomainKeys,
} from "./domainWorkflows";

test("1. Web Application project always includes frontend, backend, database, devops, and integrations", () => {
  const webAppProject = {
    id: "proj-webapp-1",
    title: "Customer Booking Portal",
    category: "Web Application · B2B SaaS",
    originalBriefText:
      "Build a web application where customers can book sessions and manage profiles.",
  };
  assert.equal(detectProjectDiscipline(webAppProject), "fullstack");
  const keys = resolveProjectDomainKeys(webAppProject);
  assert.deepEqual(keys, [
    "frontend",
    "backend",
    "database",
    "devops",
    "integrations",
  ]);

  const result = detectDomainMismatch(
    "Updated responsive navbar button styling and modal UI layout",
    "backend",
    keys
  );
  assert.equal(result.isMismatch, true);
  assert.equal(result.detectedDomain, "frontend");
  assert.equal(result.currentDomain, "backend");
});

test("2. Content writing project excludes frontend, backend, database, and devops sections", () => {
  const contentProject = {
    id: "proj-cw-1",
    title: "B2B SaaS Blog Series & Landing Copy",
    category: "Content Writing · Editorial & Copy",
    originalBriefText:
      "We need 6 SEO blog posts (1,800 words each) with outlines, tone of voice alignment, citations, and editorial proofreading for CMS publishing.",
    status: "in_progress",
    freelancerProgress: 50,
  };

  assert.equal(detectProjectDiscipline(contentProject), "content_writing");

  const keys = resolveProjectDomainKeys(contentProject);
  assert.deepEqual(keys, [
    "research_brief",
    "drafting",
    "seo_formatting",
    "editorial_qa",
    "publishing",
  ]);
  assert.equal(keys.includes("frontend"), false);
  assert.equal(keys.includes("backend"), false);
  assert.equal(keys.includes("database"), false);
  assert.equal(keys.includes("devops"), false);

  const workflows = getEffectiveDomainWorkflows(contentProject);
  assert.equal(Object.keys(workflows).length, 5);
  for (const k of keys) {
    const metrics = computeDomainMetrics(workflows[k]);
    assert.ok(metrics.reachedStep);
  }

  const bars = buildParticleChartItemsFromProject(contentProject);
  assert.equal(bars.length, 5);
  assert.equal(bars.some((b) => b.key === "frontend"), false);
  assert.equal(bars.some((b) => b.key === "research_brief"), true);

  const aggBars = buildAggregateParticleItems([contentProject]);
  assert.equal(aggBars.some((b) => b.key === "backend"), false);
});

test("3. Content writing mismatch guard detects wrong content section without software false positives", () => {
  const cwKeys = resolveProjectDomainKeys({
    id: "proj-cw-2",
    category: "Content Writing · Editorial & Copy",
    originalBriefText: "SEO blog posts, keyword optimization, and copywriting",
  });

  const seoInEditorial = detectDomainMismatch(
    "Added meta title, meta description, and primary keywords for SERP ranking",
    "editorial_qa",
    cwKeys
  );
  assert.equal(seoInEditorial.isMismatch, true);
  assert.equal(seoInEditorial.detectedDomain, "seo_formatting");

  const copyInDrafting = detectDomainMismatch(
    "Completed body copy, opening hook, and CTA paragraphs for the article",
    "drafting",
    cwKeys
  );
  assert.equal(copyInDrafting.isMismatch, false);
});

test("4. Freelancer custom domainSectionOrder and custom sections are respected across workflows and particle bars", () => {
  const customProject = {
    id: "proj-custom-1",
    title: "Custom Storefront Web App",
    category: "Web Application · B2B SaaS",
    domainSectionOrder: ["frontend", "backend", "sec-stripe-1"],
    domainWorkflows: {
      "sec-stripe-1": {
        key: "sec-stripe-1",
        label: "Stripe Payments",
        tagline: "Checkout and webhook billing",
        color: "#38BDF8",
        steps: [
          {
            id: "s1",
            stepNumber: 1,
            title: "Checkout Session",
            description: "Stripe session API",
            status: "completed" as const,
            progress: 100,
          },
          {
            id: "s2",
            stepNumber: 2,
            title: "Webhook Verification",
            description: "Signature checks",
            status: "active" as const,
            progress: 50,
          },
        ],
        reviews: [],
        feedbacks: [],
        updatedAt: new Date().toISOString(),
      },
    },
  };

  const keys = resolveProjectDomainKeys(customProject);
  assert.deepEqual(keys, ["frontend", "backend", "sec-stripe-1"]);

  const bars = buildParticleChartItemsFromProject(customProject);
  assert.equal(bars.length, 3);
  assert.equal(bars[2].label, "Stripe Payments");
  assert.equal(bars[2].value, 75);

  // Custom section mismatch detection checks label tokens too
  const workflows = getEffectiveDomainWorkflows(customProject);
  const stripeInFrontend = detectDomainMismatch(
    "Updated Stripe Payments checkout handling",
    "frontend",
    keys,
    workflows
  );
  assert.equal(stripeInFrontend.isMismatch, true);
  assert.equal(stripeInFrontend.detectedDomain, "sec-stripe-1");
});
