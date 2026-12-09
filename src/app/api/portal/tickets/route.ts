import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasPermission } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { readSafeJson } from "@/lib/security";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const isStaff = user.roles.includes("FOUNDER") || hasPermission(user, "projects:write") || hasPermission(user, "crm:read");
  const where = isStaff ? {} : { customerId: user.customerId ?? "__none__" };

  const tickets = await prisma.supportTicket.findMany({
    where,
    include: {
      customer: { include: { user: { select: { name: true, email: true } } } },
      project: { select: { projectCode: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ tickets });
}

const ticketSchema = z.object({
  projectId: z.string().optional(),
  subject: z.string().min(3).max(200),
  description: z.string().min(5).max(2000),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || !user.customerId) {
    return NextResponse.json({ error: "Customer account required to open support tickets." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = ticketSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid support ticket." }, { status: 400 });

  if (parsed.data.projectId) {
    const project = await prisma.project.findUnique({
      where: { id: parsed.data.projectId },
      select: { customerId: true },
    });
    if (!project || project.customerId !== user.customerId) {
      return NextResponse.json({ error: "Invalid or unauthorized project reference." }, { status: 403 });
    }
  }

  const ticketCode = `TKT-${Date.now().toString().slice(-6)}`;
  const ticket = await prisma.supportTicket.create({
    data: {
      ticketCode,
      customerId: user.customerId,
      projectId: parsed.data.projectId || null,
      subject: parsed.data.subject.trim(),
      description: parsed.data.description.trim(),
      priority: parsed.data.priority,
      status: "OPEN",
    },
  });

  await writeAuditLog({
    userId: user.id,
    action: "SUPPORT_TICKET_OPENED",
    entityType: "SupportTicket",
    entityId: ticket.id,
  });

  return NextResponse.json({ ticket }, { status: 201 });
}

const patchTicketSchema = z.object({
  ticketId: z.string(),
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]),
});

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user?.roles.includes("FOUNDER") && !hasPermission(user, "crm:write")) {
    return NextResponse.json({ error: "Staff permission required to update tickets." }, { status: 403 });
  }

  const body = await readSafeJson(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  const parsed = patchTicketSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid ticket status." }, { status: 400 });

  const updated = await prisma.supportTicket.update({
    where: { id: parsed.data.ticketId },
    data: { status: parsed.data.status },
  });

  await writeAuditLog({
    userId: user!.id,
    action: `SUPPORT_TICKET_${updated.status}`,
    entityType: "SupportTicket",
    entityId: updated.id,
  });

  return NextResponse.json({ ticket: updated });
}
