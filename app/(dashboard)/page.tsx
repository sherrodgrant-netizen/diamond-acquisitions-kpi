import { KPICard } from "@/components/dashboard/KPICard";
import { StatsChart } from "@/components/dashboard/StatsChart";
import { DollarSign, TrendingUp, Building2, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Mock data - will be replaced with real Salesforce data
const revenueData = [
  { name: "Jan", value: 45000 },
  { name: "Feb", value: 52000 },
  { name: "Mar", value: 48000 },
  { name: "Apr", value: 61000 },
  { name: "May", value: 55000 },
  { name: "Jun", value: 67000 },
];

const dealsData = [
  { name: "Jan", value: 4 },
  { name: "Feb", value: 6 },
  { name: "Mar", value: 5 },
  { name: "Apr", value: 8 },
  { name: "May", value: 7 },
  { name: "Jun", value: 9 },
];

const recentActivity = [
  { id: 1, type: "Deal Closed", description: "123 Main St - $450,000", time: "2 hours ago" },
  { id: 2, type: "New Lead", description: "Sarah Johnson - Buyer inquiry", time: "4 hours ago" },
  { id: 3, type: "Property Acquired", description: "456 Oak Ave - $320,000", time: "1 day ago" },
  { id: 4, type: "Deal Closed", description: "789 Pine Rd - $525,000", time: "2 days ago" },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-500 mt-1">Your key metrics at a glance</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Total Revenue"
          value="$328,000"
          description="from last month"
          icon={DollarSign}
          trend={{ value: 12.5, isPositive: true }}
        />
        <KPICard
          title="Deals Closed"
          value="39"
          description="from last month"
          icon={TrendingUp}
          trend={{ value: 8.2, isPositive: true }}
        />
        <KPICard
          title="Properties Acquired"
          value="12"
          description="from last month"
          icon={Building2}
          trend={{ value: 4.1, isPositive: true }}
        />
        <KPICard
          title="Active Leads"
          value="67"
          description="from last month"
          icon={Users}
          trend={{ value: -2.3, isPositive: false }}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <StatsChart
          title="Revenue Trend"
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

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium text-gray-600">
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentActivity.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center justify-between py-2 border-b last:border-0"
              >
                <div>
                  <p className="font-medium text-sm">{activity.type}</p>
                  <p className="text-sm text-gray-500">{activity.description}</p>
                </div>
                <span className="text-xs text-gray-400">{activity.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
