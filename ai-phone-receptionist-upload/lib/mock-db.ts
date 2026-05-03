import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import {
  Appointment,
  Call,
  DashboardData,
  FollowUpDraft,
  Lead,
  Qualification,
  ReceptionistSettings
} from "@/lib/types";

const dataPath = join(process.cwd(), ".data", "receptionist-db.json");

const settings: ReceptionistSettings = {
  businessName: "LocalLead Studio",
  senderName: "AI Receptionist",
  calendarProvider: "Google Calendar",
  consultationLengthMinutes: 15,
  simpleSiteRange: "$750-$1,500",
  redesignRange: "$2,000-$5,000+",
  escalationRules: [
    "Exact quote requested",
    "Custom technical request",
    "Angry or frustrated caller",
    "Existing client issue",
    "Do Not Contact request",
    "AI uncertainty"
  ]
};

const emptyData = (): DashboardData => ({
  leads: [],
  calls: [],
  qualifications: [],
  appointments: [],
  followUpDrafts: [],
  settings
});

const id = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

function readDb(): DashboardData {
  if (!existsSync(dataPath)) {
    return emptyData();
  }

  try {
    const parsed = JSON.parse(readFileSync(dataPath, "utf8")) as Partial<DashboardData>;
    return {
      leads: parsed.leads || [],
      calls: parsed.calls || [],
      qualifications: parsed.qualifications || [],
      appointments: parsed.appointments || [],
      followUpDrafts: parsed.followUpDrafts || [],
      settings: { ...settings, ...(parsed.settings || {}) }
    };
  } catch {
    return emptyData();
  }
}

function writeDb(db: DashboardData) {
  mkdirSync(dirname(dataPath), { recursive: true });
  writeFileSync(dataPath, JSON.stringify(db, null, 2));
}

function findLeadByPhoneInDb(db: DashboardData, phone: string) {
  const normalized = phone.replace(/\D/g, "");
  return db.leads.find((lead) => lead.phone.replace(/\D/g, "") === normalized);
}

export function getDashboardData(): DashboardData {
  return readDb();
}

export function findLeadByPhone(phone: string) {
  return findLeadByPhoneInDb(readDb(), phone);
}

export function setDraftStatus(draftId: string, approvalStatus: "Approved" | "Rejected") {
  const db = readDb();
  const draft = db.followUpDrafts.find((item) => item.id === draftId);
  if (!draft) {
    return null;
  }
  draft.approvalStatus = approvalStatus;
  writeDb(db);
  return draft;
}

export function markDoNotContact(phone: string, reason = "Caller requested no further contact") {
  const db = readDb();
  let lead = findLeadByPhoneInDb(db, phone);

  if (!lead) {
    lead = {
      id: id("lead"),
      name: "Unknown Caller",
      phone,
      businessName: "Unknown Business",
      businessType: "Unknown",
      status: "Do Not Contact",
      source: "Phone",
      createdAt: new Date().toISOString()
    };
    db.leads.unshift(lead);
  }

  lead.status = "Do Not Contact";
  db.calls.unshift({
    id: id("call"),
    leadId: lead.id,
    transcript: reason,
    summary: "Caller requested no further contact. Outreach stopped.",
    outcome: "Do Not Contact",
    sentiment: "Concerned",
    timestamp: new Date().toISOString()
  });
  writeDb(db);
  return lead;
}

export function createMockCall(payload: {
  callerName: string;
  phone: string;
  businessName: string;
  businessType: string;
  websiteUrl?: string;
  transcript: string;
  summary?: string;
  recordingUrl?: string;
  wantsBooking?: boolean;
  requestedStop?: boolean;
  pricingQuestion?: boolean;
  timestamp?: string;
}) {
  const db = readDb();
  const existing = findLeadByPhoneInDb(db, payload.phone);
  const lead =
    existing ??
    ({
      id: id("lead"),
      name: payload.callerName,
      phone: payload.phone,
      businessName: payload.businessName,
      businessType: payload.businessType,
      websiteUrl: payload.websiteUrl,
      status: "New",
      source: "Phone",
      createdAt: new Date().toISOString()
    } satisfies Lead);

  if (!existing) {
    db.leads.unshift(lead);
  }

  const outcome = payload.requestedStop
    ? "Do Not Contact"
    : payload.wantsBooking
      ? "Booked Consultation"
      : payload.pricingQuestion
        ? "Pricing Question"
        : "New Inquiry";

  lead.name = payload.callerName || lead.name;
  lead.businessName = payload.businessName || lead.businessName;
  lead.businessType = payload.businessType || lead.businessType;
  lead.websiteUrl = payload.websiteUrl || lead.websiteUrl;
  lead.status = payload.requestedStop
    ? "Do Not Contact"
    : payload.wantsBooking
      ? "Appointment Booked"
      : payload.pricingQuestion
        ? "Follow Up"
        : "Qualified";

  const qualification: Qualification = {
    id: id("qual"),
    leadId: lead.id,
    needType: payload.websiteUrl ? "Redesign" : "New Website",
    urgency: payload.wantsBooking ? "This Month" : "Exploring",
    budgetRange: payload.pricingQuestion ? "$750-$1,500" : "Unknown",
    desiredOutcome: payload.businessType === "Restaurant" ? "Online Orders" : "More Calls",
    fitScore: payload.requestedStop ? 0 : payload.wantsBooking ? 88 : 67
  };
  db.qualifications = db.qualifications.filter((item) => item.leadId !== lead.id);
  db.qualifications.unshift(qualification);

  const call: Call = {
    id: id("call"),
    leadId: lead.id,
    transcript: payload.transcript,
    summary:
      payload.summary ||
      (payload.requestedStop
        ? "Caller requested no further contact. Outreach stopped."
        : payload.wantsBooking
          ? `${payload.businessName} is interested and booked a consultation.`
          : `${payload.businessName} is a qualified ${payload.businessType} lead for website services.`),
    recordingUrl: payload.recordingUrl,
    outcome,
    sentiment: payload.requestedStop ? "Concerned" : payload.wantsBooking ? "Positive" : "Neutral",
    timestamp: payload.timestamp || new Date().toISOString()
  };
  db.calls.unshift(call);

  if (payload.wantsBooking) {
    db.appointments.unshift({
      id: id("appt"),
      leadId: lead.id,
      calendarEventId: `mock-google-event-${Date.now()}`,
      startTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      status: "Scheduled"
    });
  }

  if (!payload.requestedStop) {
    db.followUpDrafts.unshift({
      id: id("draft"),
      leadId: lead.id,
      channel: payload.wantsBooking ? "Email" : "SMS",
      approvalStatus: "Pending Approval",
      createdAt: new Date().toISOString(),
      message: payload.wantsBooking
        ? `Hi ${payload.callerName}, thanks for calling. Your consultation is booked, and we'll talk through how a better website can help ${payload.businessName} get more calls and quote requests.`
        : `Hi ${payload.callerName}, thanks for calling. I can send over a few practical website options for ${payload.businessName} and help you decide whether a simple site or redesign makes sense.`
    });
  }

  writeDb(db);
  return { lead, call, qualification };
}
