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
    const whereClause = isAdmin ? {} : { userId };

    // Get all deals
    const deals = await prisma.deal.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true } } },
    });

    // Calculate stats
    const closedDeals = deals.filter((d) => d.stage === "Closed Won");
    const totalRevenue = closedDeals.reduce((sum, d) => sum + d.commission, 0);
    const avgDealSize = closedDeals.length > 0
      ? closedDeals.reduce((sum, d) => sum + d.dealValue, 0) / closedDeals.length
      : 0;

    // Get leads for conversion rate
    const leads = await prisma.lead.findMany({ where: whereClause });
    const convertedLeads = leads.filter((l) => l.status === "Converted").length;
    const conversionRate = leads.length > 0 ? (convertedLeads / leads.length) * 100 : 0;

    // Group deals by month for chart
    const monthlyData: Record<string, number> = {};
    closedDeals.forEach((deal) => {
      const month = deal.closedDate
        ? new Date(deal.closedDate).toLocaleString("default", { month: "short" })
        : "Unknown";
      monthlyData[month] = (monthlyData[month] || 0) + deal.commission;
    });

    // Pipeline breakdown
    const pipeline = {
      prospect: deals.filter((d) => d.stage === "Prospect").length,
      underContract: deals.filter((d) => d.stage === "Under Contract").length,
      closedWon: deals.filter((d) => d.stage === "Closed Won").length,
      closedLost: deals.filter((d) => d.stage === "Closed Lost").length,
    };

    return NextResponse.json({
      stats: {
        totalRevenue,
        closedDeals: closedDeals.length,
        conversionRate: conversionRate.toFixed(1),
        avgDealSize: Math.round(avgDealSize),
      },
      monthlyRevenue: Object.entries(monthlyData).map(([name, value]) => ({
        name,
        value,
      })),
      pipeline,
      recentDeals: deals.slice(0, 10).map((deal) => ({
        id: deal.id,
        property: deal.propertyAddress,
        value: deal.dealValue,
        commission: deal.commission,
        stage: deal.stage,
        date: deal.closedDate || deal.createdAt,
        agent: deal.user.name,
      })),
    });
  } catch (error) {
    console.error("Sales API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
