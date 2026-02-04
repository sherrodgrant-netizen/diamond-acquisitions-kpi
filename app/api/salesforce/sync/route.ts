import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  syncDealsFromSalesforce,
  syncLeadsFromSalesforce,
  syncActivitiesFromSalesforce,
} from "@/lib/salesforce";

export async function POST() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user's Salesforce ID
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { salesforceId: true },
    });

    if (!user?.salesforceId) {
      return NextResponse.json(
        { error: "Salesforce account not linked. Please contact admin." },
        { status: 400 }
      );
    }

    const userId = session.user.id;
    const sfUserId = user.salesforceId;

    // Sync deals
    const deals = await syncDealsFromSalesforce(userId, sfUserId);
    for (const deal of deals) {
      await prisma.deal.upsert({
        where: { salesforceId: deal.salesforceId },
        update: deal,
        create: deal,
      });
    }

    // Sync leads
    const leads = await syncLeadsFromSalesforce(userId, sfUserId);
    for (const lead of leads) {
      await prisma.lead.upsert({
        where: { salesforceId: lead.salesforceId },
        update: lead,
        create: lead,
      });
    }

    // Sync activities
    const activities = await syncActivitiesFromSalesforce(userId, sfUserId);
    for (const activity of activities) {
      await prisma.activity.upsert({
        where: { salesforceId: activity.salesforceId },
        update: activity,
        create: activity,
      });
    }

    return NextResponse.json({
      success: true,
      synced: {
        deals: deals.length,
        leads: leads.length,
        activities: activities.length,
      },
    });
  } catch (error) {
    console.error("Salesforce sync error:", error);

    // Check if it's a configuration error
    if (error instanceof Error && error.message.includes("credentials not configured")) {
      return NextResponse.json(
        { error: "Salesforce not configured. Please set up credentials." },
        { status: 400 }
      );
    }

    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
}
