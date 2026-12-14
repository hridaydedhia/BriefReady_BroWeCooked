export type ProjectStatus =
  | "brief_analysis"
  | "clarification_needed"
  | "matching"
  | "in_progress"
  | "awaiting_approval"
  | "completed";

export type RequirementCategory = "confirmed" | "unclear" | "missing";

export type PriorityLevel = "high" | "medium" | "low";

export type MilestoneStatus =
  | "Not Started"
  | "In Progress"
  | "In Review"
  | "Approved";

export type AnnotationStatus =
  | "Open"
  | "Interpreted"
  | "Accepted"
  | "Resolved";

export type AnnotationShape = "pin" | "region";
export type AnnotationRegionStyle = "circle" | "box";
export type AnnotationPriority = "low" | "medium" | "high";

export type NotificationType =
  | "freelancer_shortlisted"
  | "proposal_received"
  | "freelancer_response"
  | "clarification_answered"
  | "milestone_ready"
  | "annotation_interpreted"
  | "change_requested"
  | "milestone_approved"
  | "scope_change_requested"
  | "project_appointed"
  | "appointment_approved"
  | "appointment_declined"
  | "progress_logged";

export type AppointmentStatus =
  | "none"
  | "pending_freelancer_approval"
  | "approved"
  | "declined";

export type ProgressHealth =
  | "On Track"
  | "Ahead of Schedule"
  | "Needs Client Input"
  | "At Risk";

export interface FreelancerProgressUpdate {
  id: string;
  projectId: string;
  freelancerId: string;
  freelancerName: string;
  milestoneId?: string;
  milestoneTitle?: string;
  progressPercent: number;
  hoursSpent?: number;
  summary: string;
  deliverableInputUrl?: string;
  deliverableInputNote?: string;
  clientInputNeeded?: string;
  health: ProgressHealth;
  createdAt: string;
}

export interface ClientProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  company: string;
  industry: string;
  teamSize: string;
  timezone: string;
  avatarUrl?: string;
  preferredCadence: string;
  bio: string;
  onboarded: boolean;
  notificationPreferences: {
    milestoneUpdates: boolean;
    annotationActivity: boolean;
    freelancerResponses: boolean;
    scopeAlerts: boolean;
    weeklyDigest: boolean;
  };
  privacySettings: {
    shareCompanyNameInShortlist: boolean;
    requireNdaBeforeBriefAccess: boolean;
    allowAiBriefSuggestions: boolean;
  };
}

export interface ProjectReference {
  id: string;
  label: string;
  url: string;
}

export interface ProjectAttachment {
  id: string;
  name: string;
  size: string;
  type: "pdf" | "figma" | "image" | "doc";
  uploadedAt: string;
}

export interface BriefRequirement {
  id: string;
  title: string;
  description: string;
  category: RequirementCategory;
  /** Exact verbatim quote from original client brief or explicit clarification answer */
  supportingQuote?: string;
  /** Explanation of ambiguity or gap for "unclear" / "missing" items */
  clarificationNote?: string;
  /** Optional AI suggestion clearly marked as non-confirmed */
  aiSuggestion?: string;
  domainTag: string;
  /** Traceability when resolved or refined via client clarification Q&A */
  clarificationAnswer?: string;
  resolvedByClarificationId?: string;
}

export type DeliverableChecklistStatus =
  | "confirmed"
  | "needs_confirmation"
  | "suggested";

export interface DeliverableChecklistItem {
  id: string;
  title: string;
  description: string;
  category: string;
  status: DeliverableChecklistStatus;
  relatedRequirementId?: string;
  relatedRequirementTitle?: string;
  supportingQuote?: string;
  clarificationQuestionId?: string;
  requiresClarification?: boolean;
}

export interface ClarificationQuestion {
  id: string;
  projectId: string;
  requirementId?: string;
  question: string;
  rationale: string;
  priority: PriorityLevel;
  sourceCategory: "unclear" | "missing";
  answer?: string;
  answeredAt?: string;
  suggestedOptions?: string[];
}

export type SkillProficiency = "Expert" | "Advanced" | "Intermediate";

export interface FreelancerSkillDetail {
  name: string;
  level: SkillProficiency;
  years?: number;
  isPrimary?: boolean;
}

export interface FreelancerProjectPitch {
  projectId: string;
  pitchSummary: string;
  highlightedSkills: string[];
  relevantPortfolioIds: string[];
  proposedApproach: string[];
  estimatedTimeline: string;
  firstMilestoneFocus: string;
  submittedAt: string;
}

export interface ExtractedSkillDemand {
  skill: string;
  priority: "must_have" | "preferred";
  category: string;
  evidence: string;
}

export interface ProjectSkillAnalysis {
  projectId: string;
  mustHaveSkills: ExtractedSkillDemand[];
  preferredSkills: ExtractedSkillDemand[];
  targetDomains: string[];
  targetIndustry: string;
  complexityTier: "Focused" | "Multi-Module" | "Enterprise / Regulated";
  recommendedMinYears: number;
  complexityDrivers: string[];
  suitabilitySummary: string;
}

export interface MatchDimensionScores {
  skillFit: number;
  domainAndPortfolioFit: number;
  experienceFit: number;
  readinessAndAvailability: number;
}

export interface MatchedSkillItem {
  skill: string;
  priority: "must_have" | "preferred";
  source: "profile" | "portfolio" | "headline" | "pitch";
  proficiency?: SkillProficiency;
  years?: number;
}

export interface ProjectMatchEvaluation {
  overallScore: number;
  suitabilityVerdict:
    | "Strong Specialist Match"
    | "Good Skill Fit"
    | "Partial Fit — Verify Gaps"
    | "Generalist Candidate";
  dimensions: MatchDimensionScores;
  matchedSkills: MatchedSkillItem[];
  missingSkills: { skill: string; priority: "must_have" | "preferred" }[];
  bonusSkills: string[];
  relevantPortfolioProjects: {
    id: string;
    title: string;
    category: string;
    matchedTechnologies: string[];
    outcomeImpact?: string;
  }[];
  matchExplanation: string;
  matchHighlights: string[];
  isFreelancerTailored: boolean;
  tailoredPitch?: FreelancerProjectPitch;
}

export interface FreelancerCandidate {
  id: string;
  name: string;
  email?: string;
  title: string;
  avatarColor: string;
  avatarUrl?: string;
  location: string;
  timezone: string;
  skills: string[];
  skillCategories?: string[];
  skillDetails?: FreelancerSkillDetail[];
  rating: number;
  ratingCount: number;
  completionRatio: number;
  projectsCompleted: number;
  shortIntro: string;
  availability: string;
  availabilityStatus?: "Available Now" | "Available in 1-2 Weeks" | "Limited Capacity";
  weeklyHours?: number;
  preferredProjectTypes?: string[];
  domainIndustries?: string[];
  deliveryApproach?: string;
  tailoredProjectPitches?: Record<string, FreelancerProjectPitch>;
  responseTime: string;
  matchScore: number;
  matchExplanation: string;
  matchEvaluation?: ProjectMatchEvaluation;
  profileStatus?: FreelancerProfileStatus | "registered";
  yearsOfExperience?: number;
  currentRoleTitle?: string;
  pricingType?: PricingType;
  startingRate?: number | null;
  currency?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  linkedinUrl?: string;
  otherLinks?: FreelancerOtherLink[];
  resumeFilename?: string;
  resumeUrl?: string;
  portfolioProjects?: FreelancerProjectExperience[];
  tailoredProposal: {
    summary: string;
    proposedApproach: string[];
    estimatedTimeline: string;
    firstMilestoneFocus: string;
    isFreelancerTailored?: boolean;
    highlightedSkills?: string[];
  };
  invitationStatus:
    | "pending"
    | "shortlisted"
    | "appointed"
    | "accepted"
    | "declined"
    | "selected";
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  specialty: string;
  avatarColor: string;
  isLead: boolean;
  timezone: string;
  availabilityStatus: "Online" | "In Focus" | "Offline";
}

export interface DeliverableItem {
  id: string;
  label: string;
  completed: boolean;
}

export interface Milestone {
  id: string;
  projectId: string;
  phaseNumber: number;
  phaseTitle: string;
  title: string;
  description: string;
  assignedSpecialist: string;
  dueDate: string;
  status: MilestoneStatus;
  progress: number;
  deliverables: DeliverableItem[];
  reviewScreenshotId?: string;
  submittedAt?: string;
  approvedAt?: string;
  changeRequestNote?: string;
}

export interface AnnotationAIInterpretation {
  summary: string;
  proposedAction: string;
  affectedComponent: string;
  impactLevel: "Low" | "Medium" | "High";
  briefContextRef?: string;
  isAiSuggestion: true;
  specialistReviewState: "pending_specialist" | "accepted" | "edited" | "rejected";
  specialistEditedNote?: string;
}

export type ReviewMediaKind =
  | "screenshot"
  | "image"
  | "preview-file"
  | "pdf"
  | "video"
  | "website";

export interface ReviewPdfPage {
  pageNumber: number;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  sections?: { heading: string; body: string }[];
}

export interface ReviewVideoChapter {
  timestampSec: number;
  label: string;
  imageUrl: string;
  caption?: string;
}

export interface VisualAnnotation {
  id: string;
  screenshotId: string;
  projectId: string;
  milestoneId: string;
  indexNumber: number;
  shape: AnnotationShape;
  regionStyle?: AnnotationRegionStyle;
  pinColor?: string;
  priority?: AnnotationPriority;
  categoryTag?: string;
  /** Percentages 0-100 relative to media canvas */
  x: number;
  y: number;
  width?: number;
  height?: number;
  /** Optional media-specific anchors for video, PDF, and website annotations */
  timestampSec?: number;
  pageNumber?: number;
  websiteUrl?: string;
  websiteViewport?: "desktop" | "tablet" | "mobile";
  scrollX?: number;
  scrollY?: number;
  authorName: string;
  authorRole: "Client" | "Specialist";
  comment: string;
  createdAt: string;
  updatedAt?: string;
  status: AnnotationStatus;
  aiInterpretation?: AnnotationAIInterpretation;
}

export interface ReviewScreenshot {
  id: string;
  projectId: string;
  milestoneId: string;
  title: string;
  version: string;
  imageUrl: string;
  /** Optional video/PDF media source URL or data URL */
  mediaUrl?: string;
  livePreviewUrl?: string;
  kind?: ReviewMediaKind;
  durationSec?: number;
  pageCount?: number;
  pdfPages?: ReviewPdfPage[];
  videoChapters?: ReviewVideoChapter[];
  uploadedBy: string;
  uploadedAt: string;
  viewport: string;
}

export interface ScopeChangeRequest {
  id: string;
  projectId: string;
  title: string;
  requestedBy: string;
  requestedAt: string;
  affectedRequirementId: string;
  affectedRequirementTitle: string;
  originalConfirmedText: string;
  proposedChangeText: string;
  impactSummary: string;
  timelineImpact: string;
  status: "pending" | "accepted" | "rejected";
}

export interface ActivityEvent {
  id: string;
  projectId: string;
  projectTitle: string;
  actor: string;
  actorRole: "Client" | "Specialist" | "BriefReady AI";
  action: string;
  detail: string;
  timestamp: string;
  category: "brief" | "matching" | "milestone" | "annotation" | "scope" | "message";
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: "client" | "specialist";
  content: string;
  timestamp: string;
  attachmentName?: string;
}

export interface ChatContactProjectLink {
  projectId: string;
  projectTitle: string;
  relation: "appointed" | "shortlisted" | "roster";
}

export interface ChatContact {
  id: string;
  name: string;
  email?: string;
  role: "client" | "freelancer";
  title: string;
  company?: string;
  avatarColor: string;
  skills?: string[];
  boundProjects: ChatContactProjectLink[];
}

export interface ClientSummary {
  id: string;
  name: string;
  email: string;
  company?: string;
  role?: string;
  industry?: string;
  teamSize?: string;
  timezone?: string;
  bio?: string;
  avatarColor?: string;
}

export interface Conversation {
  id: string;
  projectId: string;
  projectTitle: string;
  clientId?: string;
  freelancerId?: string;
  participantName: string;
  participantTitle: string;
  participantAvatarColor: string;
  participantOnline: boolean;
  unreadCount: number;
  lastMessageAt: string;
  messages: ChatMessage[];
}

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  projectId?: string;
  projectTitle?: string;
  timestamp: string;
  read: boolean;
  actionHref: string;
}

export interface Project {
  id: string;
  title: string;
  category: string;
  status: ProjectStatus;
  clientId?: string;
  clientName?: string;
  clientCompany?: string;
  clientProfile?: ClientSummary;
  briefVersion?: string;
  currentPhase?: string;
  createdAt: string;
  updatedAt: string;
  targetStartDate: string;
  targetEndDate: string;
  cadence: string;
  originalBriefText: string;
  summary: string;
  expectedDeliverables: string[];
  technicalConstraints: string[];
  references: ProjectReference[];
  attachments: ProjectAttachment[];
  clarityScore: number;
  isMockedAiAnalysis: boolean;
  requirements: BriefRequirement[];
  clarifications: ClarificationQuestion[];
  deliverablesChecklist?: DeliverableChecklistItem[];
  shortlistedFreelancerIds: string[];
  selectedFreelancerId?: string;
  appointmentStatus?: AppointmentStatus;
  appointedAt?: string;
  appointmentNote?: string;
  freelancerRespondedAt?: string;
  freelancerResponseNote?: string;
  freelancerProgress?: number;
  progressUpdates?: FreelancerProgressUpdate[];
  domainSectionOrder?: ProjectDomainKey[];
  domainWorkflows?: Record<string, DomainWorkflowState>;
  teamRoster: TeamMember[];
  milestones: Milestone[];
  scopeChangeRequests: ScopeChangeRequest[];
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

// ============================================================================
// Unified Dual-Persona Auth & Specialist Profile Extensions (Stage 1)
// ============================================================================

export type UserRole = "client" | "freelancer" | "admin";

export type SessionMode = "supabase" | "demo";

export type FreelancerProfileStatus =
  | "draft"
  | "pending_review"
  | "approved"
  | "rejected"
  | "suspended";

export type PricingType = "Hourly" | "Fixed Project";

export interface FreelancerOtherLink {
  id: string;
  label: string;
  url: string;
}

export interface FreelancerProjectScreenshot {
  id: string;
  name: string;
  path: string;
  url: string;
}

export interface FreelancerProjectExperience {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  role: string;
  category: string;
  clientOrOrganization?: string;
  outcomeImpact?: string;
  liveUrl?: string;
  repositoryUrl?: string;
  screenshots: FreelancerProjectScreenshot[];
}

export interface FreelancerOnboardingProfile {
  userId: string;
  fullName: string;
  professionalHeadline: string;
  avatarUrl?: string;
  avatarPath?: string;
  contactEmail: string;
  shortBio: string;
  yearsOfExperience: number;
  currentRoleTitle?: string;
  skills: string[];
  skillCategories: string[];
  skillDetails?: FreelancerSkillDetail[];
  availabilityStatus?: "Available Now" | "Available in 1-2 Weeks" | "Limited Capacity";
  weeklyHours?: number;
  preferredProjectTypes?: string[];
  domainIndustries?: string[];
  deliveryApproach?: string;
  tailoredProjectPitches?: Record<string, FreelancerProjectPitch>;
  resumeUrl?: string;
  resumePath?: string;
  resumeFilename?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  linkedinUrl?: string;
  otherLinks: FreelancerOtherLink[];
  projects: FreelancerProjectExperience[];
  pricingType: PricingType;
  startingRate: number | null;
  currency: string;
  status: FreelancerProfileStatus;
  rejectionReason?: string;
  suspensionReason?: string;
  adminNotes?: string;
  profileCompletion: number;
  submittedAt?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  updatedAt?: string;
}

export interface AuthSession {
  mode: SessionMode;
  role: UserRole;
  userId: string;
  email: string;
  displayName: string;
  isDemo: boolean;
  freelancerStatus?: FreelancerProfileStatus;
}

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
  bio: string;
  skills: string[];
  specializations: string[];
  experienceLevel: "Mid-Level" | "Senior" | "Staff / Principal";
  portfolioLinks: PortfolioLink[];
  contactEmail: string;
  emailVerified: boolean;
  preferredCategories: string[];
  availability: "Available" | "Limited Capacity" | "Booked";
  timezone: string;
  responseTime: string;
  onboarded: boolean;
  projectsAccepted: number;
  projectsFinishedAllApproved: number;
  rating: number | null;
  ratingCount: number;
}
