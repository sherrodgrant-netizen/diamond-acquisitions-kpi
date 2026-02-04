import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get all agents with their stats
    const agents = await prisma.user.findMany({
      where: { role: "AGENT" },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        deals: {
          where: { stage: "Closed Won" },
          select: { commission: true, dealValue: true },
        },
        leads: {
          select: { status: true },
        },
        _count: {
          select: {
            deals: true,
            leads: true,
            activities: true,
          },
        },
      },
    });

    const agentStats = agents.map((agent) => {
      const totalRevenue = agent.deals.reduce((sum, d) => sum + d.commission, 0);
      const closedDeals = agent.deals.length;
      const totalLeads = agent.leads.length;
      const convertedLeads = agent.leads.filter((l) => l.status === "Converted").length;
      const conversionRate = totalLeads > 0 ? (convertedLeads / totalLeads) * 100 : 0;

      return {
        id: agent.id,
        name: agent.name,
        email: agent.email,
        deals: closedDeals,
        revenue: totalRevenue,
        leads: totalLeads,
        conversionRate: conversionRate.toFixed(1),
        activities: agent._count.activities,
        status: "active", // Could be determined by recent activity
        joinedAt: agent.createdAt,
      };
    });

    // Calculate team totals
    const teamStats = {
      totalAgents: agents.length,
      totalRevenue: agentStats.reduce((sum, a) => sum + a.revenue, 0),
      totalDeals: agentStats.reduce((sum, a) => sum + a.deals, 0),
      topPerformer: agentStats.sort((a, b) => b.revenue - a.revenue)[0]?.name || "N/A",
    };

    return NextResponse.json({
      agents: agentStats,
      teamStats,
    });
  } catch (error) {
    console.error("Admin agents API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
