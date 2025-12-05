"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Mail, CheckCircle2, AlertCircle, ExternalLink } from "lucide-react";

interface GmailConnectionCardProps {
  workspaceSlug: string;
  hasConnection: boolean;
  email: string | null;
}

export function GmailConnectionCard({
  workspaceSlug,
  hasConnection,
  email,
}: GmailConnectionCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Mail className="h-5 w-5" />
          <CardTitle>Gmail Connection</CardTitle>
        </div>
        <CardDescription>
          Connect your Gmail account to fetch and respond to emails
        </CardDescription>
      </CardHeader>
      <CardContent>
        {hasConnection ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-lg border p-4">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              <div className="flex-1">
                <p className="font-medium">Connected</p>
                <p className="text-sm text-muted-foreground">{email}</p>
              </div>
              <Badge variant="secondary">Active</Badge>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" asChild>
                <a href={`/api/auth/google?workspace=${workspaceSlug}`}>
                  Reconnect Account
                </a>
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-lg border border-yellow-200 bg-yellow-50 p-4">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              <div className="flex-1">
                <p className="font-medium text-yellow-800">Not Connected</p>
                <p className="text-sm text-yellow-700">
                  Connect your Gmail to start managing emails
                </p>
              </div>
            </div>
            <Button asChild>
              <a href={`/api/auth/google?workspace=${workspaceSlug}`}>
                <Mail className="h-4 w-4 mr-2" />
                Connect Gmail Account
                <ExternalLink className="h-4 w-4 ml-2" />
              </a>
            </Button>
          </div>
        )}

        <div className="mt-6 rounded-lg bg-muted p-4">
          <h4 className="font-medium mb-2">Required Permissions</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Read email messages and settings</li>
            <li>• Compose and modify email drafts</li>
            <li>• Send email on your behalf</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
