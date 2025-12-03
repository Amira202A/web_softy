import { createLazyFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Server,
  Database,
  Cpu,
  HardDrive,
  Wifi,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Activity,
  RefreshCw,
  Clock,
  Zap,
  Cloud,
  Shield,
} from "lucide-react";
import { useState } from "react";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  staggerContainer,
  staggerItem,
  fadeSlideUp,
} from "@/utils/animationVariants";

export const Route = createLazyFileRoute("/admin/system")({
  component: AdminSystemPage,
});

type ServiceStatus = "operational" | "degraded" | "outage";

interface SystemService {
  name: string;
  status: ServiceStatus;
  uptime: number;
  responseTime: number;
  lastCheck: Date;
}

const systemServices: SystemService[] = [
  {
    name: "Web Application",
    status: "operational",
    uptime: 99.99,
    responseTime: 45,
    lastCheck: new Date(),
  },
  {
    name: "Firebase Auth",
    status: "operational",
    uptime: 99.95,
    responseTime: 120,
    lastCheck: new Date(),
  },
  {
    name: "Firestore Database",
    status: "operational",
    uptime: 99.98,
    responseTime: 85,
    lastCheck: new Date(),
  },
  {
    name: "Cloud Storage",
    status: "operational",
    uptime: 99.97,
    responseTime: 150,
    lastCheck: new Date(),
  },
  {
    name: "Payment Gateway (Paymee)",
    status: "operational",
    uptime: 99.9,
    responseTime: 320,
    lastCheck: new Date(),
  },
  {
    name: "Email Service",
    status: "degraded",
    uptime: 98.5,
    responseTime: 850,
    lastCheck: new Date(),
  },
  {
    name: "Video Streaming CDN",
    status: "operational",
    uptime: 99.92,
    responseTime: 65,
    lastCheck: new Date(),
  },
];

function AdminSystemPage() {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 2000);
  };

  const systemStats = {
    cpuUsage: 42,
    memoryUsage: 68,
    diskUsage: 55,
    networkIn: "2.4 GB/s",
    networkOut: "1.8 GB/s",
    activeConnections: 1245,
    requestsPerSecond: 456,
    avgResponseTime: 125,
  };

  const getStatusIcon = (status: ServiceStatus) => {
    switch (status) {
      case "operational":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "degraded":
        return <AlertTriangle className="h-5 w-5 text-amber-500" />;
      case "outage":
        return <XCircle className="h-5 w-5 text-red-500" />;
    }
  };

  const getStatusBadge = (status: ServiceStatus) => {
    switch (status) {
      case "operational":
        return (
          <Badge className="bg-green-100 text-green-700">Operational</Badge>
        );
      case "degraded":
        return <Badge className="bg-amber-100 text-amber-700">Degraded</Badge>;
      case "outage":
        return <Badge className="bg-red-100 text-red-700">Outage</Badge>;
    }
  };

  const operationalCount = systemServices.filter(
    (s) => s.status === "operational"
  ).length;

  return (
    <AdminLayout>
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="space-y-6 p-6"
      >
        {/* Header */}
        <motion.div
          variants={fadeSlideUp}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              System Health
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Monitor system performance and service status
            </p>
          </div>
          <Button
            variant="outline"
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw
              className={`h-4 w-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </motion.div>

        {/* Overall Status */}
        <motion.div variants={staggerItem}>
          <Card
            className={`border-2 ${operationalCount === systemServices.length ? "border-green-500 bg-green-50 dark:bg-green-900/20" : "border-amber-500 bg-amber-50 dark:bg-amber-900/20"}`}
          >
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                {operationalCount === systemServices.length ? (
                  <CheckCircle className="h-12 w-12 text-green-500" />
                ) : (
                  <AlertTriangle className="h-12 w-12 text-amber-500" />
                )}
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    {operationalCount === systemServices.length
                      ? "All Systems Operational"
                      : "Some Systems Degraded"}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    {operationalCount} of {systemServices.length} services
                    operational
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Resource Usage */}
        <motion.div
          variants={staggerItem}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Cpu className="h-5 w-5 text-blue-600" />
                </div>
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  CPU
                </span>
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {systemStats.cpuUsage}%
              </p>
              <Progress value={systemStats.cpuUsage} className="h-2" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Server className="h-5 w-5 text-purple-600" />
                </div>
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  Memory
                </span>
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {systemStats.memoryUsage}%
              </p>
              <Progress value={systemStats.memoryUsage} className="h-2" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <HardDrive className="h-5 w-5 text-emerald-600" />
                </div>
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  Disk
                </span>
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {systemStats.diskUsage}%
              </p>
              <Progress value={systemStats.diskUsage} className="h-2" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-rose-100 rounded-lg">
                  <Wifi className="h-5 w-5 text-rose-600" />
                </div>
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  Network
                </span>
              </div>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                ↓ {systemStats.networkIn}
              </p>
              <p className="text-sm text-gray-500">
                ↑ {systemStats.networkOut}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Performance Metrics */}
        <motion.div
          variants={staggerItem}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <Card>
            <CardContent className="p-6 text-center">
              <Activity className="h-10 w-10 mx-auto mb-3 text-blue-500" />
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {systemStats.activeConnections.toLocaleString()}
              </p>
              <p className="text-gray-500">Active Connections</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Zap className="h-10 w-10 mx-auto mb-3 text-amber-500" />
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {systemStats.requestsPerSecond}
              </p>
              <p className="text-gray-500">Requests/Second</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Clock className="h-10 w-10 mx-auto mb-3 text-green-500" />
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {systemStats.avgResponseTime}ms
              </p>
              <p className="text-gray-500">Avg Response Time</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Service Status */}
        <motion.div variants={staggerItem}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cloud className="h-5 w-5" />
                Service Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {systemServices.map((service) => (
                  <div
                    key={service.name}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      {getStatusIcon(service.status)}
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {service.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          {service.responseTime}ms response time
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {service.uptime}%
                        </p>
                        <p className="text-xs text-gray-500">Uptime</p>
                      </div>
                      {getStatusBadge(service.status)}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={staggerItem}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Maintenance Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button variant="outline" className="h-auto py-4 flex-col">
                  <Database className="h-6 w-6 mb-2" />
                  <span>Clear Cache</span>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex-col">
                  <RefreshCw className="h-6 w-6 mb-2" />
                  <span>Restart Services</span>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex-col">
                  <HardDrive className="h-6 w-6 mb-2" />
                  <span>Backup Data</span>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex-col">
                  <Activity className="h-6 w-6 mb-2" />
                  <span>Run Diagnostics</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AdminLayout>
  );
}
