export type AccountRole = "freelancer" | "client";

export type AvailabilityState = "Available" | "Limited Capacity" | "Booked";

export type ExperienceLevel = "Mid-Level" | "Senior" | "Staff / Principal";

export type RequirementCategory = "confirmed" | "unclear" | "missing";

export type ProposalStatus =
  | "Draft"
  | "Submitted"
  | "Selected"
  | "Declined"
  | "Withdrawn";

export type MilestoneStatus =
  | "Not started"
  | "In progress"
  | "In review"
  | "Approved";

export type AnnotationStatus =
  | "Open"
  | "Interpreted"
  | "Accepted"
  | "Resolved";

export type ScopeClassification =
  | "Within scope"
  | "Clarification of existing item"
  | "New / out of scope";

export type DeveloperNotificationType =
  | "project_invitation"
  | "proposal_status"
  | "project_decision"
  | "clarification_answered"
  | "milestone_ready"
  | "annotation_interpreted"
  | "changes_requested"
  | "milestone_approved"
  | "change_request_raised"
  | "rating_received";

export interface PortfolioLink {
  id: string;
  title: string;
  url: string;
  category: string;
}

export interface FreelancerProfile {
  id: string;
  fullName: string;
  title: string;
  avatarColor: string;
  photoLabel?: string;
  bio: string;
  skills: string[];
  specializations: string[];
  experienceLevel: ExperienceLevel;
  portfolioLinks: PortfolioLink[];
  contactEmail: string;
  emailVerified: boolean;
  preferredCategories: string[];
  availability: AvailabilityState;
  timezone: string;
  responseTime: string;
  onboarded: boolean;
  activeRole: AccountRole;
  // Platform-derived reputation fields (cannot be manually inflated)
  projectsAccepted: number;
  projectsFinishedAllApproved: number;
  rating: number | null; // null => "New" (no zero score!)
  ratingCount: number;
  notificationPreferences: {
    invitations: boolean;
    proposalUpdates: boolean;
    annotationAlerts: boolean;
    scopeWatchAlerts: boolean;
    milestoneFeedback: boolean;
  };
  privacySettings: {
    showAvailabilityInShortlist: boolean;
    shareTimezoneWithClients: boolean;
    discloseAiDraftingUsage: boolean;
  };
}

export interface BriefRequirement {
  id: string;
  title: string;
  description: string;
  category: RequirementCategory;
  supportingQuote?: string;
  clarificationNote?: string;
  domainTag: string;
}

export interface ClarificationQA {
  id: string;
  question: string;
  sourceCategory: "unclear" | "missing";
  answer?: string;
  answeredAt?: string;
}

export interface BriefAttachment {
  id: string;
  name: string;
  size: string;
  type: "pdf" | "doc" | "image";
}

export interface BriefReference {
  id: string;
  label: string;
  url: string;
}

export interface ProjectInvitation {
  id: string;
  projectId: string;
  projectTitle: string;
  clientName: string;
  clientCompany: string;
  category: string;
  requiredSkills: string[];
  clarityScore: number;
  projectStatus: "Shortlisting" | "Awaiting Proposal" | "Clarifying" | "Selected" | "Declined";
  invitedAt: string;
  targetTimeline: string;
  originalClientRequest: string;
  confirmedRequirements: BriefRequirement[];
  unclearRequirements: BriefRequirement[];
  missingInformation: BriefRequirement[];
  deliverablesChecklist: string[];
  references: BriefReference[];
  attachments: BriefAttachment[];
  clarifications: ClarificationQA[];
}

export interface ProposalFidelityCheck {
  passed: boolean;
  warnings: string[];
  confirmedFactsPreserved: number;
  totalConfirmedFacts: number;
  openQuestionsPreserved: number;
  totalOpenQuestions: number;
}

export interface DeveloperProposal {
  id: string;
  invitationId: string;
  projectId: string;
  projectTitle: string;
  clientName: string;
  status: ProposalStatus;
  aiDraftNotice: string;
  summary: string;
  relevantExperience: string;
  approachSteps: string[];
  preservedConfirmedFacts: string[];
  acknowledgedOpenQuestions: string[];
  portfolioRefs: string[];
  estimatedTimeline: string;
  submittedAt?: string;
  fidelity: ProposalFidelityCheck;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  specialty: string;
  avatarColor: string;
  isLead: boolean;
  assignedPhases: number[];
  assignedTasks: string[];
  progressPct: number;
  status: "Online" | "In Focus" | "Offline";
}

export interface DeliverableCheck {
  id: string;
  label: string;
  completed: boolean;
}

export interface DeveloperMilestone {
  id: string;
  projectId: string;
  phaseNumber: number;
  phaseTitle: string;
  name: string;
  description: string;
  assignedOwner: string;
  dueDate: string;
  status: MilestoneStatus;
  progress: number;
  deliverables: DeliverableCheck[];
  previewId?: string;
  clientFeedback?: string;
  submittedAt?: string;
  approvedAt?: string;
}

export interface ReviewPreviewAsset {
  id: string;
  projectId: string;
  milestoneId: string;
  title: string;
  version: string;
  imageUrl: string;
  livePreviewUrl?: string;
  uploadedBy: string;
  uploadedAt: string;
  kind: "screenshot" | "image" | "preview-file";
}

export interface AnnotationAIInterpretation {
  summary: string;
  proposedChange: string;
  briefContextRef: string;
  isAiSuggestion: true;
  specialistDecision: "pending" | "accepted" | "edited" | "rejected";
  specialistNote?: string;
}

export interface ClientAnnotation {
  id: string;
  previewId: string;
  projectId: string;
  milestoneId: string;
  indexNumber: number;
  shape: "pin" | "region";
  x: number;
  y: number;
  width?: number;
  height?: number;
  clientName: string;
  comment: string;
  createdAt: string;
  status: AnnotationStatus;
  aiInterpretation?: AnnotationAIInterpretation;
}

export interface ScopeWatchRecord {
  id: string;
  projectId: string;
  projectTitle: string;
  newClientRequest: string;
  matchingConfirmedQuote?: string;
  aiClassification: ScopeClassification;
  leadOverrideClassification?: ScopeClassification;
  overrideLog?: string;
  reason: string;
  date: string;
  changeRequestStatus: "None" | "Pending Review" | "Accepted (New Brief v2)" | "Dismissed";
  dismissReason?: string;
  briefVersionTag?: string;
}

export interface SpecialistProject {
  id: string;
  title: string;
  clientName: string;
  clientCompany: string;
  category: string;
  currentPhase: string;
  briefVersion: string;
  progress: number;
  nextMilestone: string;
  dueDate: string;
  status: "Active" | "Awaiting Client Approval" | "Completed";
  originalClientRequest: string;
  confirmedBrief: BriefRequirement[];
  deliverablesChecklist: string[];
  teamMembers: TeamMember[];
  milestones: DeveloperMilestone[];
  domainSectionOrder?: ProjectDomainKey[];
  domainWorkflows?: Record<string, DomainWorkflowState>;
}

export type KnownProjectDomainKey =
  | "frontend"
  | "backend"
  | "database"
  | "devops"
  | "integrations"
  | "responsive_qa"
  | "research_brief"
  | "drafting"
  | "seo_formatting"
  | "editorial_qa"
  | "publishing"
  | "discovery_ux"
  | "visual_design"
  | "prototyping"
  | "design_handoff"
  | "strategy_audit"
  | "creative_assets"
  | "campaign_setup"
  | "analytics_opt"
  | "scripting"
  | "production_edit"
  | "sound_color"
  | "export_delivery"
  | "data_prep"
  | "evaluation_qa"
  | "deployment_ops";

export type ProjectDomainKey = KnownProjectDomainKey | (string & {});

export type DomainStepStatus =
  | "completed"
  | "active"
  | "in_review"
  | "pending"
  | "blocked";

export interface DomainWorkflowStep {
  id: string;
  stepNumber: number;
  title: string;
  description: string;
  status: DomainStepStatus;
  progress: number;
  owner?: string;
  updatedAt?: string;
}

export interface DomainReviewItem {
  id: string;
  domain: ProjectDomainKey;
  stepId?: string;
  stepTitle?: string;
  authorName: string;
  authorRole: "freelancer";
  title: string;
  summary: string;
  status: "In Progress" | "Ready for Review" | "Completed";
  progressPercent: number;
  previewUrl?: string;
  createdAt: string;
}

export interface DomainFeedbackItem {
  id: string;
  domain: ProjectDomainKey;
  stepId?: string;
  stepTitle?: string;
  authorName: string;
  authorRole: "client";
  comment: string;
  decision: "Approved" | "Changes Requested" | "Comment";
  createdAt: string;
}

export interface DomainWorkflowState {
  key: ProjectDomainKey;
  label: string;
  tagline?: string;
  color?: string;
  iconKey?: string;
  steps: DomainWorkflowStep[];
  reviews: DomainReviewItem[];
  feedbacks: DomainFeedbackItem[];
  updatedAt: string;
}

export interface ParticleBarItem {
  key: string;
  label: string;
  value: number;
  status: "completed" | "in_progress" | "in_review" | "not_started";
  color: string;
  secondaryColor?: string;
  subtitle?: string;
  reachedStep?: string;
  reviewCount?: number;
  feedbackCount?: number;
}

export interface ProjectMessage {
  id: string;
  senderName: string;
  senderRole: "client" | "lead" | "specialist";
  content: string;
  timestamp: string;
  readByRecipient: boolean;
  attachmentName?: string;
}

export interface MessageThread {
  id: string;
  projectId: string;
  projectTitle: string;
  threadType: "client-direct" | "specialist-internal";
  participantName: string;
  participantRole: string;
  participantAvatarColor: string;
  unreadCount: number;
  lastMessageAt: string;
  messages: ProjectMessage[];
}

export interface DeveloperNotification {
  id: string;
  type: DeveloperNotificationType;
  title: string;
  description: string;
  projectTitle?: string;
  timestamp: string;
  read: boolean;
  href: string;
}

export interface WorkspaceActivityItem {
  id: string;
  projectId: string;
  projectTitle: string;
  actor: string;
  action: string;
  detail: string;
  timestamp: string;
  category: "phase" | "approval" | "annotation" | "scope" | "proposal" | "message";
}
