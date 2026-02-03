import { KPICard } from "@/components/dashboard/KPICard";
import { StatsChart } from "@/components/dashboard/StatsChart";
import { DollarSign, TrendingUp, Target, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

// Mock data - will be replaced with real Salesforce data
const monthlyRevenue = [
  { name: "Jan", value: 45000 },
  { name: "Feb", value: 52000 },
  { name: "Mar", value: 48000 },
  { name: "Apr", value: 61000 },
  { name: "May", value: 55000 },
  { name: "Jun", value: 67000 },
];

const conversionData = [
  { name: "Week 1", value: 24 },
  { name: "Week 2", value: 28 },
  { name: "Week 3", value: 31 },
  { name: "Week 4", value: 35 },
];

const recentDeals = [
  { id: 1, property: "123 Main Street", value: 450000, commission: 13500, status: "Closed", date: "2024-01-15" },
  { id: 2, property: "456 Oak Avenue", value: 525000, commission: 15750, status: "Closed", date: "2024-01-12" },
  { id: 3, property: "789 Pine Road", value: 380000, commission: 11400, status: "Pending", date: "2024-01-10" },
  { id: 4, property: "321 Elm Street", value: 620000, commission: 18600, status: "Under Contract", date: "2024-01-08" },
  { id: 5, property: "654 Maple Drive", value: 290000, commission: 8700, status: "Closed", date: "2024-01-05" },
];

function getStatusColor(status: string) {
  switch (status) {
    case "Closed":
      return "bg-green-100 text-green-800";
    case "Pending":
      return "bg-yellow-100 text-yellow-800";
    case "Under Contract":
      return "bg-blue-100 text-blue-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

export default function SalesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Sales</h1>
        <p className="text-gray-500 mt-1">Track your sales performance and deals</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Total Revenue (YTD)"
          value="$328,000"
          description="vs $285,000 last year"
          icon={DollarSign}
          trend={{ value: 15.1, isPositive: true }}
        />
        <KPICard
          title="Deals Closed"
          value="39"
          description="this year"
          icon={TrendingUp}
          trend={{ value: 8.2, isPositive: true }}
        />
        <KPICard
          title="Conversion Rate"
          value="32%"
          description="leads to deals"
          icon={Target}
          trend={{ value: 4.5, isPositive: true }}
        />
        <KPICard
          title="Avg. Days to Close"
          value="45"
          description="days average"
          icon={Clock}
          trend={{ value: -5.2, isPositive: true }}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <StatsChart
          title="Monthly Revenue"
          data={monthlyRevenue}
          type="bar"
          color="#0f172a"
        />
        <StatsChart
          title="Weekly Conversion Rate (%)"
          data={conversionData}
          type="line"
          color="#10b981"
        />
      </div>

      {/* Recent Deals Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium text-gray-600">
            Recent Deals
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Property</TableHead>
                <TableHead>Deal Value</TableHead>
                <TableHead>Commission</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentDeals.map((deal) => (
                <TableRow key={deal.id}>
                  <TableCell className="font-medium">{deal.property}</TableCell>
                  <TableCell>${deal.value.toLocaleString()}</TableCell>
                  <TableCell>${deal.commission.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(deal.status)} variant="secondary">
                      {deal.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-gray-500">{deal.date}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
