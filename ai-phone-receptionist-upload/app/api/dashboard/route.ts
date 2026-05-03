import { getDashboardData } from "@/lib/mock-db";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(getDashboardData());
}
