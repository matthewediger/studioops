"use client";

import { formatDistanceToNow } from "@/lib/date-utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Mail, MailOpen, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Email {
  id: string;
  threadId: string;
  from: string;
  to: string;
  cc: string;
  subject: string;
  snippet: string;
  body: string;
  receivedAt: string;
  isRead: boolean;
  labels: string[];
}

interface EmailListProps {
  emails: Email[];
  isLoading: boolean;
  onRefresh: () => void;
  onSelectEmail: (email: Email) => void;
  selectedEmailId?: string;
}

export function EmailList({
  emails,
  isLoading,
  onRefresh,
  onSelectEmail,
  selectedEmailId,
}: EmailListProps) {
  const extractName = (from: string) => {
    const match = from.match(/^([^<]+)/);
    return match ? match[1].trim() : from;
  };

  const extractEmail = (from: string) => {
    const match = from.match(/<([^>]+)>/);
    return match ? match[1] : from;
  };

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[...Array(5)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-full" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (emails.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Mail className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No emails found</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={onRefresh}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <ScrollArea className="h-[calc(100vh-220px)]">
      <div className="space-y-2 pr-4">
        {emails.map((email) => (
          <Card
            key={email.id}
            className={cn(
              "cursor-pointer transition-colors hover:bg-muted/50",
              selectedEmailId === email.id && "bg-muted border-primary",
              !email.isRead && "border-l-4 border-l-blue-500"
            )}
            onClick={() => onSelectEmail(email)}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {email.isRead ? (
                      <MailOpen className="h-4 w-4 text-muted-foreground shrink-0" />
                    ) : (
                      <Mail className="h-4 w-4 text-blue-500 shrink-0" />
                    )}
                    <span
                      className={cn(
                        "font-medium truncate",
                        !email.isRead && "font-semibold"
                      )}
                    >
                      {extractName(email.from)}
                    </span>
                    <span className="text-xs text-muted-foreground truncate">
                      &lt;{extractEmail(email.from)}&gt;
                    </span>
                  </div>
                  <p
                    className={cn(
                      "text-sm truncate",
                      !email.isRead && "font-medium"
                    )}
                  >
                    {email.subject || "(no subject)"}
                  </p>
                  <p className="text-sm text-muted-foreground truncate mt-1">
                    {email.snippet}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {formatDistanceToNow(new Date(email.receivedAt))}
                  </span>
                  {!email.isRead && (
                    <Badge variant="secondary" className="text-xs">
                      New
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </ScrollArea>
  );
}
