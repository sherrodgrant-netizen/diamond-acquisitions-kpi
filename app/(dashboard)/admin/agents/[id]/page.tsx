import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { KPICard } from "@/components/dashboard/KPICard";
import { StatsChart } from "@/components/dashboard/StatsChart";
import { DollarSign, TrendingUp, Target, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";

// Mock data - will be replaced with real data from database
const agentData: Record<string, {
  id: string;
  name: string;
  email: string;
  deals: number;
  revenue: number;
  status: string;
  conversionRate: number;
  avgDealSize: number;
}> = {
  "1": { id: "1", name: "John Smith", email: "john@diamondacq.com", deals: 12, revenue: 156000, status: "active", conversionRate: 28, avgDealSize: 13000 },
  "2": { id: "2", name: "Sarah Johnson", email: "sarah@diamondacq.com", deals: 15, revenue: 198000, status: "active", conversionRate: 35, avgDealSize: 13200 },
  "3": { id: "3", name: "Mike Williams", email: "mike@diamondacq.com", deals: 8, revenue: 92000, status: "active", conversionRate: 22, avgDealSize: 11500 },
  "4": { id: "4", name: "Emily Davis", email: "emily@diamondacq.com", deals: 18, revenue: 234000, status: "active", conversionRate: 42, avgDealSize: 13000 },
  "5": { id: "5", name: "Chris Brown", email: "chris@diamondacq.com", deals: 6, revenue: 78000, status: "inactive", conversionRate: 18, avgDealSize: 13000 },
};

const revenueData = [
  { name: "Jan", value: 12000 },
  { name: "Feb", value: 18000 },
  { name: "Mar", value: 15000 },
  { name: "Apr", value: 22000 },
  { name: "May", value: 19000 },
  { name: "Jun", value: 25000 },
];

const dealsData = [
  { name: "Jan", value: 2 },
  { name: "Feb", value: 3 },
  { name: "Mar", value: 2 },
  { name: "Apr", value: 4 },
  { name: "May", value: 3 },
  { name: "Jun", value: 4 },
];

interface AgentDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AgentDetailPage({ params }: AgentDetailPageProps) {
  const session = await auth();
  const { id } = await params;

  // Only admins can access this page
  if (session?.user?.role !== "ADMIN") {
    redirect("/");
  }

  const agent = agentData[id];

  if (!agent) {
    redirect("/admin");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to All Agents
          </Button>
        </Link>
      </div>

      {/* Agent Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="bg-slate-900 text-white text-xl">
                {agent.name.split(" ").map((n) => n[0]).join("")}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold">{agent.name}</h1>
                <Badge
                  variant="secondary"
                  className={
                    agent.status === "active"
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-800"
                  }
                >
                  {agent.status}
                </Badge>
              </div>
              <p className="text-gray-500">{agent.email}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Agent KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Total Revenue"
          value={`$${agent.revenue.toLocaleString()}`}
          description="this year"
          icon={DollarSign}
        />
        <KPICard
          title="Deals Closed"
          value={agent.deals}
          description="this year"
          icon={TrendingUp}
        />
        <KPICard
          title="Conversion Rate"
          value={`${agent.conversionRate}%`}
          description="leads to deals"
          icon={Target}
        />
        <KPICard
          title="Avg. Deal Size"
          value={`$${agent.avgDealSize.toLocaleString()}`}
          description="per transaction"
          icon={DollarSign}
        />
      </div>

      {/* Agent Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <StatsChart
          title="Monthly Revenue"
          data={revenueData}
          type="line"
          color="#0f172a"
        />
        <StatsChart
          title="Deals Closed"
          data={dealsData}
          type="bar"
          color="#3b82f6"
        />
      </div>
    </div>
  );
}
