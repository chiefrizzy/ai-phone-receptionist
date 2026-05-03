import { createMockCall } from "@/lib/mock-db";

export const dynamic = "force-dynamic";

const scenarios = {
  redesign_booking: {
    callerName: "Rosa Medina",
    phone: "(555) 019-4402",
    businessName: "Medina Landscaping",
    businessType: "Landscaping",
    websiteUrl: "https://medinalandscaping.example",
    wantsBooking: true,
    pricingQuestion: true,
    transcript:
      "Caller runs a landscaping company and wants a redesign that creates more quote requests. They asked about pricing and agreed to a consultation."
  },
  pricing_only: {
    callerName: "Chris Nolan",
    phone: "(555) 010-2291",
    businessName: "Nolan HVAC",
    businessType: "HVAC",
    pricingQuestion: true,
    transcript:
      "Caller asked what a simple local business website usually costs and wanted a follow-up with examples."
  },
  remove_me: {
    callerName: "Amelia Grant",
    phone: "(555) 012-9020",
    businessName: "Grant Salon",
    businessType: "Salon",
    requestedStop: true,
    transcript: "Caller asked if this was automated and requested no more calls or messages."
  }
};

export async function POST(request: Request) {
  const body = (await request.json()) as { scenario?: keyof typeof scenarios };
  const scenario = scenarios[body.scenario || "redesign_booking"];
  return Response.json(createMockCall(scenario));
}
