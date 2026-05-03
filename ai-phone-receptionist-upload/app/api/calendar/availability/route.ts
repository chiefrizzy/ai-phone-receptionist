import { getMockAvailability } from "@/lib/mock-calendar";

export async function GET() {
  return Response.json({
    provider: "Google Calendar",
    mode: "mock",
    slots: getMockAvailability()
  });
}
