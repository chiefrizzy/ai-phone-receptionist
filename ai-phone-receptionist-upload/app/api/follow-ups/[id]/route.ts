import { setDraftStatus } from "@/lib/mock-db";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const body = (await request.json()) as { approvalStatus?: "Approved" | "Rejected" };
  if (body.approvalStatus !== "Approved" && body.approvalStatus !== "Rejected") {
    return Response.json({ error: "approvalStatus must be Approved or Rejected" }, { status: 400 });
  }

  const draft = setDraftStatus(params.id, body.approvalStatus);
  if (!draft) {
    return Response.json({ error: "Follow-up draft not found" }, { status: 404 });
  }

  return Response.json(draft);
}
