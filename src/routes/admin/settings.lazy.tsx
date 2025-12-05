import { createLazyFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Settings,
  Globe,
  Bell,
  Shield,
  Palette,
  Save,
  CreditCard,
  Moon,
  Sun,
} from "lucide-react";
import { useState } from "react";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  staggerContainer,
  staggerItem,
  fadeSlideUp,
} from "@/utils/animationVariants";

export const Route = createLazyFileRoute("/admin/settings")({
  component: AdminSettingsPage,
});

function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState("general");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 1500);
  };

  const tabs = [
    { id: "general", label: "General", icon: Settings },
    { id: "payments", label: "Payments", icon: CreditCard },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "security", label: "Security", icon: Shield },
    { id: "appearance", label: "Appearance", icon: Palette },
  ];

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
              Platform Settings
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Configure platform-wide settings and preferences
            </p>
          </div>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-rose-600 hover:bg-rose-700"
          >
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </motion.div>

        <div className="flex gap-6">
          {/* Sidebar */}
          <motion.div variants={staggerItem} className="w-64 shrink-0">
            <Card>
              <CardContent className="p-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                        activeTab === tab.id
                          ? "bg-rose-50 text-rose-600 dark:bg-rose-900/20"
                          : "text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="font-medium">{tab.label}</span>
                    </button>
                  );
                })}
              </CardContent>
            </Card>
          </motion.div>

          {/* Content */}
          <motion.div variants={staggerItem} className="flex-1">
            {activeTab === "general" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    General Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="siteName">Site Name</Label>
                      <Input id="siteName" defaultValue="Softy Education" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="siteUrl">Site URL</Label>
                      <Input
                        id="siteUrl"
                        defaultValue="https://Softy Education.com"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Site Description</Label>
                    <Textarea
                      id="description"
                      rows={3}
                      defaultValue="Tunisia's premier online learning platform for students and teachers."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="language">Default Language</Label>
                      <select
                        id="language"
                        className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500 dark:bg-gray-800 dark:border-gray-700"
                        defaultValue="fr"
                      >
                        <option value="fr">Français</option>
                        <option value="ar">العربية</option>
                        <option value="en">English</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="timezone">Timezone</Label>
                      <select
                        id="timezone"
                        className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500 dark:bg-gray-800 dark:border-gray-700"
                        defaultValue="Africa/Tunis"
                      >
                        <option value="Africa/Tunis">
                          Africa/Tunis (GMT+1)
                        </option>
                        <option value="Europe/Paris">
                          Europe/Paris (GMT+1)
                        </option>
                        <option value="UTC">UTC</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="supportEmail">Support Email</Label>
                    <Input
                      id="supportEmail"
                      type="email"
                      defaultValue="support@Softy Education.com"
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === "payments" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Payment Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="currency">Currency</Label>
                      <select
                        id="currency"
                        className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500 dark:bg-gray-800 dark:border-gray-700"
                        defaultValue="TND"
                      >
                        <option value="TND">TND - Tunisian Dinar</option>
                        <option value="EUR">EUR - Euro</option>
                        <option value="USD">USD - US Dollar</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="commission">
                        Platform Commission (%)
                      </Label>
                      <Input
                        id="commission"
                        type="number"
                        min="0"
                        max="100"
                        defaultValue="15"
                      />
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-3">
                      Paymee Integration
                    </h4>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="paymeeApiKey">API Key</Label>
                        <Input
                          id="paymeeApiKey"
                          type="password"
                          defaultValue="••••••••••••••••"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="paymeeSecret">API Secret</Label>
                        <Input
                          id="paymeeSecret"
                          type="password"
                          defaultValue="••••••••••••••••"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="paymeeSandbox"
                          className="rounded"
                          defaultChecked
                        />
                        <Label htmlFor="paymeeSandbox">
                          Enable Sandbox Mode
                        </Label>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="minPayout">Minimum Payout Amount</Label>
                      <Input
                        id="minPayout"
                        type="number"
                        min="0"
                        defaultValue="100"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="payoutSchedule">Payout Schedule</Label>
                      <select
                        id="payoutSchedule"
                        className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500 dark:bg-gray-800 dark:border-gray-700"
                        defaultValue="monthly"
                      >
                        <option value="weekly">Weekly</option>
                        <option value="biweekly">Bi-Weekly</option>
                        <option value="monthly">Monthly</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === "notifications" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5" />
                    Notification Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    {[
                      {
                        id: "newUser",
                        label: "New User Registration",
                        desc: "Notify when a new user signs up",
                      },
                      {
                        id: "newCourse",
                        label: "New Course Submission",
                        desc: "Notify when a teacher submits a new course",
                      },
                      {
                        id: "payment",
                        label: "Payment Received",
                        desc: "Notify on successful payments",
                      },
                      {
                        id: "report",
                        label: "Content Report",
                        desc: "Notify when content is reported",
                      },
                      {
                        id: "review",
                        label: "New Review",
                        desc: "Notify when a course receives a review",
                      },
                    ].map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
                      >
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {item.label}
                          </p>
                          <p className="text-sm text-gray-500">{item.desc}</p>
                        </div>
                        <div className="flex gap-4">
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              className="rounded"
                              defaultChecked
                            />
                            <span className="text-sm">Email</span>
                          </label>
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              className="rounded"
                              defaultChecked
                            />
                            <span className="text-sm">Push</span>
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="emailFrom">Email From Address</Label>
                    <Input
                      id="emailFrom"
                      type="email"
                      defaultValue="noreply@Softy Education.com"
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === "security" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Security Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    {[
                      {
                        id: "2fa",
                        label: "Two-Factor Authentication",
                        desc: "Require 2FA for admin accounts",
                        checked: true,
                      },
                      {
                        id: "passwordPolicy",
                        label: "Strong Password Policy",
                        desc: "Require minimum 8 characters with numbers and symbols",
                        checked: true,
                      },
                      {
                        id: "sessionTimeout",
                        label: "Session Timeout",
                        desc: "Auto logout after 30 minutes of inactivity",
                        checked: false,
                      },
                      {
                        id: "ipWhitelist",
                        label: "IP Whitelist for Admin",
                        desc: "Only allow admin access from specific IPs",
                        checked: false,
                      },
                    ].map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
                      >
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {item.label}
                          </p>
                          <p className="text-sm text-gray-500">{item.desc}</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            defaultChecked={item.checked}
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-rose-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-600"></div>
                        </label>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="maxAttempts">Max Login Attempts</Label>
                      <Input
                        id="maxAttempts"
                        type="number"
                        min="1"
                        defaultValue="5"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lockoutTime">
                        Lockout Time (minutes)
                      </Label>
                      <Input
                        id="lockoutTime"
                        type="number"
                        min="1"
                        defaultValue="15"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === "appearance" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Palette className="h-5 w-5" />
                    Appearance Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>Theme Mode</Label>
                    <div className="flex gap-4">
                      {[
                        { id: "light", label: "Light", icon: Sun },
                        { id: "dark", label: "Dark", icon: Moon },
                        { id: "system", label: "System", icon: Settings },
                      ].map((theme) => {
                        const Icon = theme.icon;
                        return (
                          <button
                            key={theme.id}
                            className="flex-1 p-4 border rounded-lg hover:border-rose-500 focus:border-rose-500 focus:ring-2 focus:ring-rose-500 transition-colors"
                          >
                            <Icon className="h-6 w-6 mx-auto mb-2" />
                            <span className="text-sm">{theme.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Primary Color</Label>
                    <div className="flex gap-3">
                      {[
                        "bg-rose-500",
                        "bg-blue-500",
                        "bg-emerald-500",
                        "bg-purple-500",
                        "bg-amber-500",
                        "bg-cyan-500",
                      ].map((color) => (
                        <button
                          key={color}
                          className={`w-10 h-10 rounded-full ${color} ring-2 ring-offset-2 ring-transparent hover:ring-gray-400 focus:ring-rose-500`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="logo">Logo URL</Label>
                    <Input id="logo" defaultValue="/logo.svg" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="favicon">Favicon URL</Label>
                    <Input id="favicon" defaultValue="/favicon.ico" />
                  </div>
                </CardContent>
              </Card>
            )}
          </motion.div>
        </div>
      </motion.div>
    </AdminLayout>
  );
}
