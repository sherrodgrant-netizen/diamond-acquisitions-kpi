import { KPICard } from "@/components/dashboard/KPICard";
import { StatsChart } from "@/components/dashboard/StatsChart";
import { Building2, DollarSign, TrendingUp, MapPin } from "lucide-react";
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
const acquisitionsData = [
  { name: "Jan", value: 2 },
  { name: "Feb", value: 3 },
  { name: "Mar", value: 2 },
  { name: "Apr", value: 4 },
  { name: "May", value: 3 },
  { name: "Jun", value: 5 },
];

const investmentData = [
  { name: "Jan", value: 320000 },
  { name: "Feb", value: 485000 },
  { name: "Mar", value: 290000 },
  { name: "Apr", value: 620000 },
  { name: "May", value: 410000 },
  { name: "Jun", value: 750000 },
];

const recentAcquisitions = [
  { id: 1, property: "456 Oak Ave", purchasePrice: 320000, estimatedValue: 380000, status: "Acquired", date: "2024-01-14" },
  { id: 2, property: "789 Birch Lane", purchasePrice: 275000, estimatedValue: 340000, status: "Acquired", date: "2024-01-10" },
  { id: 3, property: "123 Cedar Court", purchasePrice: 410000, estimatedValue: 480000, status: "In Progress", date: "2024-01-08" },
  { id: 4, property: "567 Willow Way", purchasePrice: 295000, estimatedValue: 350000, status: "Under Review", date: "2024-01-05" },
  { id: 5, property: "890 Spruce Street", purchasePrice: 520000, estimatedValue: 620000, status: "Acquired", date: "2024-01-02" },
];

function getStatusColor(status: string) {
  switch (status) {
    case "Acquired":
      return "bg-green-100 text-green-800";
    case "In Progress":
      return "bg-blue-100 text-blue-800";
    case "Under Review":
      return "bg-yellow-100 text-yellow-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

function calculateROI(purchase: number, estimated: number) {
  return (((estimated - purchase) / purchase) * 100).toFixed(1);
}

export default function AcquisitionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Acquisitions</h1>
        <p className="text-gray-500 mt-1">Track property acquisitions and investments</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Properties Acquired"
          value="19"
          description="this year"
          icon={Building2}
          trend={{ value: 26.7, isPositive: true }}
        />
        <KPICard
          title="Total Investment"
          value="$2.87M"
          description="capital deployed"
          icon={DollarSign}
          trend={{ value: 18.3, isPositive: true }}
        />
        <KPICard
          title="Avg. ROI"
          value="21.4%"
          description="on acquisitions"
          icon={TrendingUp}
          trend={{ value: 3.2, isPositive: true }}
        />
        <KPICard
          title="Active Markets"
          value="5"
          description="target areas"
          icon={MapPin}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <StatsChart
          title="Monthly Acquisitions"
          data={acquisitionsData}
          type="bar"
          color="#0f172a"
        />
        <StatsChart
          title="Investment Volume ($)"
          data={investmentData}
          type="line"
          color="#8b5cf6"
        />
      </div>

      {/* Recent Acquisitions Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium text-gray-600">
            Recent Acquisitions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Property</TableHead>
                <TableHead>Purchase Price</TableHead>
                <TableHead>Est. Value</TableHead>
                <TableHead>Potential ROI</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentAcquisitions.map((acquisition) => (
                <TableRow key={acquisition.id}>
                  <TableCell className="font-medium">{acquisition.property}</TableCell>
                  <TableCell>${acquisition.purchasePrice.toLocaleString()}</TableCell>
                  <TableCell>${acquisition.estimatedValue.toLocaleString()}</TableCell>
                  <TableCell className="text-green-600 font-medium">
                    +{calculateROI(acquisition.purchasePrice, acquisition.estimatedValue)}%
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(acquisition.status)} variant="secondary">
                      {acquisition.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-gray-500">{acquisition.date}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
