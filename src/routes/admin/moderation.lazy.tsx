import { createLazyFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Shield, Flag, CheckCircle, AlertTriangle, Inbox } from "lucide-react";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  staggerContainer,
  staggerItem,
  fadeSlideUp,
} from "@/utils/animationVariants";

export const Route = createLazyFileRoute("/admin/moderation")({
  component: AdminModerationPage,
});

function AdminModerationPage() {
  // In a real implementation, this would fetch flagged reviews, reported content, etc.
  // For now, we show an empty state since there's no dedicated moderation data

  return (
    <AdminLayout>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        {/* Header */}
        <motion.div variants={fadeSlideUp}>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="h-6 w-6" />
            Content Moderation
          </h1>
          <p className="text-muted-foreground">
            Review flagged content and manage reported items
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div variants={staggerItem}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <Flag className="h-6 w-6 mx-auto mb-2 text-amber-600" />
                <p className="text-2xl font-bold text-amber-600">0</p>
                <p className="text-xs text-muted-foreground">Pending Reviews</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <AlertTriangle className="h-6 w-6 mx-auto mb-2 text-red-600" />
                <p className="text-2xl font-bold text-red-600">0</p>
                <p className="text-xs text-muted-foreground">Flagged Content</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <CheckCircle className="h-6 w-6 mx-auto mb-2 text-emerald-600" />
                <p className="text-2xl font-bold text-emerald-600">0</p>
                <p className="text-xs text-muted-foreground">Resolved Today</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Inbox className="h-6 w-6 mx-auto mb-2 text-indigo-600" />
                <p className="text-2xl font-bold text-indigo-600">0</p>
                <p className="text-xs text-muted-foreground">Total Reports</p>
              </CardContent>
            </Card>
          </div>
        </motion.div>

        {/* Main Content */}
        <motion.div variants={staggerItem}>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Flag className="h-5 w-5" />
                Reported Items Queue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-16">
                <div className="relative mb-4 inline-block">
                  <Shield className="h-16 w-16 text-muted-foreground/30" />
                  <div className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                    <CheckCircle className="h-5 w-5 text-emerald-600" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold mb-2">All clear!</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  There are no reported items requiring your attention. Flagged
                  reviews and content will appear here when users report them.
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Guidelines Card */}
        <motion.div variants={staggerItem}>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Moderation Guidelines</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="p-4 rounded-lg bg-muted/50">
                  <Badge className="mb-2 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
                    Remove
                  </Badge>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Hate speech or discrimination</li>
                    <li>• Explicit or inappropriate content</li>
                    <li>• Personal information sharing</li>
                    <li>• Spam or promotional content</li>
                  </ul>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <Badge className="mb-2 bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                    Warn
                  </Badge>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Off-topic reviews</li>
                    <li>• Mild language issues</li>
                    <li>• Unverified claims</li>
                    <li>• Borderline content</li>
                  </ul>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <Badge className="mb-2 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                    Dismiss
                  </Badge>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• False reports</li>
                    <li>• Legitimate criticism</li>
                    <li>• No policy violations</li>
                    <li>• Competitor sabotage</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AdminLayout>
  );
}
