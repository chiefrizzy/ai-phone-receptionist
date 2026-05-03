export type LeadStatus =
  | "New"
  | "Qualified"
  | "Appointment Booked"
  | "Follow Up"
  | "Proposal Needed"
  | "Closed"
  | "Lost"
  | "Do Not Contact";

export type CallOutcome =
  | "New Inquiry"
  | "Pricing Question"
  | "Booked Consultation"
  | "Needs Human Review"
  | "Not Interested"
  | "Do Not Contact";

export type Sentiment = "Positive" | "Neutral" | "Concerned" | "Negative";

export type ApprovalStatus = "Pending Approval" | "Approved" | "Rejected";

export type Lead = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  businessName: string;
  businessType: string;
  websiteUrl?: string;
  status: LeadStatus;
  source: "Phone" | "Website" | "Manual" | "Mock";
  createdAt: string;
};

export type Qualification = {
  id: string;
  leadId: string;
  needType: "New Website" | "Redesign" | "Landing Page" | "Unsure";
  urgency: "This Week" | "This Month" | "Quarter" | "Exploring";
  budgetRange: "$750-$1,500" | "$2,000-$5,000+" | "Unknown";
  desiredOutcome: "More Calls" | "Bookings" | "Quote Requests" | "Credibility" | "Online Orders";
  fitScore: number;
};

export type Call = {
  id: string;
  leadId: string;
  transcript: string;
  summary: string;
  recordingUrl?: string;
  outcome: CallOutcome;
  sentiment: Sentiment;
  timestamp: string;
};

export type Appointment = {
  id: string;
  leadId: string;
  calendarEventId: string;
  startTime: string;
  status: "Scheduled" | "Completed" | "Cancelled";
};

export type FollowUpDraft = {
  id: string;
  leadId: string;
  channel: "Email" | "SMS";
  message: string;
  approvalStatus: ApprovalStatus;
  createdAt: string;
};

export type ReceptionistSettings = {
  businessName: string;
  senderName: string;
  calendarProvider: "Google Calendar";
  consultationLengthMinutes: number;
  simpleSiteRange: "$750-$1,500";
  redesignRange: "$2,000-$5,000+";
  escalationRules: string[];
};

export type DashboardData = {
  leads: Lead[];
  calls: Call[];
  qualifications: Qualification[];
  appointments: Appointment[];
  followUpDrafts: FollowUpDraft[];
  settings: ReceptionistSettings;
};
