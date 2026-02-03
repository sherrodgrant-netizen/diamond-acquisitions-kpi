import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { KPICard } from "@/components/dashboard/KPICard";
import { Users, DollarSign, TrendingUp, Award } from "lucide-react";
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";

// Mock data - will be replaced with real data from database
const agents = [
  { id: "1", name: "John Smith", email: "john@diamondacq.com", deals: 12, revenue: 156000, status: "active" },
  { id: "2", name: "Sarah Johnson", email: "sarah@diamondacq.com", deals: 15, revenue: 198000, status: "active" },
  { id: "3", name: "Mike Williams", email: "mike@diamondacq.com", deals: 8, revenue: 92000, status: "active" },
  { id: "4", name: "Emily Davis", email: "emily@diamondacq.com", deals: 18, revenue: 234000, status: "active" },
  { id: "5", name: "Chris Brown", email: "chris@diamondacq.com", deals: 6, revenue: 78000, status: "inactive" },
];

export default async function AdminPage() {
  const session = await auth();

  // Only admins can access this page
  if (session?.user?.role !== "ADMIN") {
    redirect("/");
  }

  const totalAgents = agents.length;
  const activeAgents = agents.filter((a) => a.status === "active").length;
  const totalRevenue = agents.reduce((sum, a) => sum + a.revenue, 0);
  const totalDeals = agents.reduce((sum, a) => sum + a.deals, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of all agents and team performance</p>
      </div>

      {/* Team KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Total Agents"
          value={totalAgents}
          description={`${activeAgents} active`}
          icon={Users}
        />
        <KPICard
          title="Team Revenue"
          value={`$${(totalRevenue / 1000).toFixed(0)}K`}
          description="this year"
          icon={DollarSign}
          trend={{ value: 22.4, isPositive: true }}
        />
        <KPICard
          title="Total Deals"
          value={totalDeals}
          description="closed this year"
          icon={TrendingUp}
          trend={{ value: 15.8, isPositive: true }}
        />
        <KPICard
          title="Top Performer"
          value="Emily D."
          description="$234K revenue"
          icon={Award}
        />
      </div>

      {/* Agents Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium text-gray-600">
            All Agents
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Agent</TableHead>
                <TableHead>Deals Closed</TableHead>
                <TableHead>Revenue</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {agents.map((agent) => (
                <TableRow key={agent.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-slate-900 text-white text-xs">
                          {agent.name.split(" ").map((n) => n[0]).join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{agent.name}</p>
                        <p className="text-sm text-gray-500">{agent.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{agent.deals}</TableCell>
                  <TableCell>${agent.revenue.toLocaleString()}</TableCell>
                  <TableCell>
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
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/admin/agents/${agent.id}`}
                      className="text-blue-600 hover:underline text-sm"
                    >
                      View Details
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
