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

    // Get all deals (treating some as acquisitions for demo)
    const deals = await prisma.deal.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true } } },
    });

    // For demo purposes, we'll treat deals as acquisitions
    // In production, you'd have a separate Acquisition model
    const acquisitions = deals.map((deal) => ({
      ...deal,
      purchasePrice: deal.dealValue * 0.85, // Simulated purchase price
      estimatedValue: deal.dealValue,
      roi: ((deal.dealValue - deal.dealValue * 0.85) / (deal.dealValue * 0.85)) * 100,
    }));

    const completedAcquisitions = acquisitions.filter((a) => a.stage === "Closed Won");
    const totalInvestment = completedAcquisitions.reduce((sum, a) => sum + a.purchasePrice, 0);
    const totalValue = completedAcquisitions.reduce((sum, a) => sum + a.estimatedValue, 0);
    const avgROI = completedAcquisitions.length > 0
      ? completedAcquisitions.reduce((sum, a) => sum + a.roi, 0) / completedAcquisitions.length
      : 0;

    // Group by month for chart
    const monthlyData: Record<string, number> = {};
    completedAcquisitions.forEach((acq) => {
      const month = acq.closedDate
        ? new Date(acq.closedDate).toLocaleString("default", { month: "short" })
        : "Unknown";
      monthlyData[month] = (monthlyData[month] || 0) + 1;
    });

    return NextResponse.json({
      stats: {
        totalAcquisitions: completedAcquisitions.length,
        totalInvestment,
        totalValue,
        avgROI: avgROI.toFixed(1),
        activeMarkets: 5, // Placeholder
      },
      monthlyAcquisitions: Object.entries(monthlyData).map(([name, value]) => ({
        name,
        value,
      })),
      recentAcquisitions: acquisitions.slice(0, 10).map((acq) => ({
        id: acq.id,
        property: acq.propertyAddress,
        purchasePrice: acq.purchasePrice,
        estimatedValue: acq.estimatedValue,
        roi: acq.roi.toFixed(1),
        status: acq.stage === "Closed Won" ? "Acquired" : acq.stage === "Under Contract" ? "In Progress" : "Under Review",
        date: acq.closedDate || acq.createdAt,
        agent: acq.user.name,
      })),
    });
  } catch (error) {
    console.error("Acquisitions API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
