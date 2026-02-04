import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const isAdmin = session.user.role === "ADMIN";

    // Build where clause based on role
    const whereClause = isAdmin ? {} : { userId };

    // Get deals stats
    const deals = await prisma.deal.findMany({
      where: whereClause,
    });

    const totalDeals = deals.length;
    const closedDeals = deals.filter((d) => d.stage === "Closed Won").length;
    const totalRevenue = deals
      .filter((d) => d.stage === "Closed Won")
      .reduce((sum, d) => sum + d.commission, 0);
    const totalDealValue = deals
      .filter((d) => d.stage === "Closed Won")
      .reduce((sum, d) => sum + d.dealValue, 0);

    // Get leads stats
    const leads = await prisma.lead.findMany({
      where: whereClause,
    });

    const totalLeads = leads.length;
    const convertedLeads = leads.filter((l) => l.status === "Converted").length;
    const conversionRate = totalLeads > 0 ? (convertedLeads / totalLeads) * 100 : 0;

    // Get activities stats
    const activities = await prisma.activity.findMany({
      where: whereClause,
      orderBy: { completedAt: "desc" },
      take: 10,
    });

    // Get recent deals for activity feed
    const recentDeals = await prisma.deal.findMany({
      where: whereClause,
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: { user: { select: { name: true } } },
    });

    return NextResponse.json({
      stats: {
        totalRevenue,
        totalDealValue,
        totalDeals,
        closedDeals,
        totalLeads,
        convertedLeads,
        conversionRate: conversionRate.toFixed(1),
        activitiesCount: activities.length,
      },
      recentDeals: recentDeals.map((deal) => ({
        id: deal.id,
        type: deal.stage === "Closed Won" ? "Deal Closed" : "Deal Updated",
        description: `${deal.propertyAddress} - $${deal.dealValue.toLocaleString()}`,
        agent: deal.user.name,
        date: deal.updatedAt,
      })),
      recentActivities: activities.map((act) => ({
        id: act.id,
        type: act.type,
        subject: act.subject,
        date: act.completedAt,
      })),
    });
  } catch (error) {
    console.error("Dashboard API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
