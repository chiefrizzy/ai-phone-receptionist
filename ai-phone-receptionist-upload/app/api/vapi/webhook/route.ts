import { createMockCall, markDoNotContact } from "@/lib/mock-db";
import { receptionistSystemPrompt, vapiToolDefinitions } from "@/lib/receptionist-script";

export const dynamic = "force-dynamic";

type UnknownRecord = Record<string, unknown>;

type VapiWebhookBody = UnknownRecord & {
  type?: string;
  phone?: string;
  callerName?: string;
  businessName?: string;
  businessType?: string;
  websiteUrl?: string;
  transcript?: string;
  wantsBooking?: boolean;
  requestedStop?: boolean;
  pricingQuestion?: boolean;
  toolCall?: {
    name?: string;
    arguments?: Record<string, string>;
  };
  message?: UnknownRecord & {
    type?: string;
    status?: string;
    transcript?: string;
    summary?: string;
    endedReason?: string;
    recordingUrl?: string;
    startedAt?: string;
    endedAt?: string;
    call?: UnknownRecord;
    artifact?: UnknownRecord;
    analysis?: UnknownRecord;
  };
};

function asRecord(value: unknown): UnknownRecord {
  return typeof value === "object" && value !== null ? (value as UnknownRecord) : {};
}

function getString(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }
  return "";
}

function includesAny(text: string, terms: string[]) {
  const lower = text.toLowerCase();
  return terms.some((term) => lower.includes(term));
}

function extractVapiCall(body: VapiWebhookBody) {
  const message = asRecord(body.message);
  const call = asRecord(message.call);
  const customer = asRecord(call.customer);
  const artifact = asRecord(message.artifact);
  const analysis = asRecord(message.analysis);
  const structured = asRecord(analysis.structuredData);
  const toolArgs = body.toolCall?.arguments || {};

  const transcript = getString(
    body.transcript,
    message.transcript,
    artifact.transcript,
    "Vapi call received without a transcript yet."
  );
  const summary = getString(
    message.summary,
    analysis.summary,
    structured.summary,
    transcript.slice(0, 220)
  );
  const combinedText = `${transcript} ${summary}`;

  const phone = getString(
    body.phone,
    toolArgs.phone,
    customer.number,
    customer.phoneNumber,
    call.customerPhoneNumber,
    "(unknown phone)"
  );

  return {
    callerName: getString(body.callerName, toolArgs.callerName, structured.callerName, structured.name, "Unknown Caller"),
    phone,
    businessName: getString(
      body.businessName,
      toolArgs.businessName,
      structured.businessName,
      structured.company,
      "Unknown Business"
    ),
    businessType: getString(
      body.businessType,
      toolArgs.businessType,
      structured.businessType,
      structured.industry,
      "Local Business"
    ),
    websiteUrl: getString(body.websiteUrl, toolArgs.websiteUrl, structured.websiteUrl, structured.website),
    transcript,
    summary,
    recordingUrl: getString(body.recordingUrl, message.recordingUrl, artifact.recordingUrl),
    wantsBooking:
      Boolean(body.wantsBooking) ||
      body.toolCall?.name === "book_consultation" ||
      includesAny(combinedText, ["booked", "appointment", "consultation", "calendar"]),
    requestedStop:
      Boolean(body.requestedStop) ||
      body.toolCall?.name === "mark_do_not_contact" ||
      includesAny(combinedText, ["do not contact", "remove me", "unsubscribe", "stop calling", "stop texting"]),
    pricingQuestion:
      Boolean(body.pricingQuestion) || includesAny(combinedText, ["price", "pricing", "cost", "how much", "quote"]),
    timestamp: getString(message.endedAt, message.startedAt, call.endedAt, call.startedAt)
  };
}

function shouldRecordCall(body: VapiWebhookBody) {
  if (body.toolCall?.name) {
    return true;
  }
  if (!body.message) {
    return true;
  }

  const message = body.message;
  return (
    message.type === "end-of-call-report" ||
    (message.type === "status-update" && message.status === "ended") ||
    message.type === "call-ended"
  );
}

export async function GET() {
  return Response.json({
    mode: "mock",
    prompt: receptionistSystemPrompt,
    tools: vapiToolDefinitions
  });
}

export async function POST(request: Request) {
  const body = (await request.json()) as VapiWebhookBody;

  if (body.toolCall?.name === "mark_do_not_contact" && body.toolCall.arguments?.phone) {
    return Response.json({ lead: markDoNotContact(body.toolCall.arguments.phone, body.toolCall.arguments.reason) });
  }

  if (!shouldRecordCall(body)) {
    return Response.json({ ok: true, ignored: body.message?.type || body.type || "non-final-vapi-event" });
  }

  const result = createMockCall(extractVapiCall(body));

  return Response.json({ mode: "live-local", ...result });
}
