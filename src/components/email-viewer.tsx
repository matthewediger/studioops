"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDate } from "@/lib/date-utils";
import {
  Sparkles,
  Save,
  RefreshCw,
  Edit2,
  X,
  Copy,
  Check,
} from "lucide-react";
import type { Email } from "./email-list";

interface EmailViewerProps {
  email: Email;
  workspaceSlug: string;
  onClose?: () => void;
}

export function EmailViewer({ email, workspaceSlug, onClose }: EmailViewerProps) {
  const [draft, setDraft] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPushing, setIsPushing] = useState(false);
  const [clientMatch, setClientMatch] = useState<string | null>(null);
  const [additionalContext, setAdditionalContext] = useState("");
  const [showContextInput, setShowContextInput] = useState(false);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [showRefineInput, setShowRefineInput] = useState(false);

  const extractName = (from: string) => {
    const match = from.match(/^([^<]+)/);
    return match ? match[1].trim() : from;
  };

  const extractEmail = (from: string) => {
    const match = from.match(/<([^>]+)>/);
    return match ? match[1] : from;
  };

  const generateReply = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch("/api/generate-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspace: workspaceSlug,
          email: {
            ...email,
            receivedAt: new Date(email.receivedAt),
          },
          includeThread: true,
          additionalContext: additionalContext || undefined,
        }),
      });

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      setDraft(data.reply);
      setClientMatch(data.clientMatch);
      setShowContextInput(false);
    } catch (error) {
      console.error("Error generating reply:", error);
      alert("Failed to generate reply. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const refineReply = async () => {
    if (!feedback.trim()) return;

    setIsGenerating(true);
    try {
      const response = await fetch("/api/generate-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspace: workspaceSlug,
          email: {
            ...email,
            receivedAt: new Date(email.receivedAt),
          },
          refine: true,
          currentDraft: draft,
          feedback,
        }),
      });

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      setDraft(data.reply);
      setFeedback("");
      setShowRefineInput(false);
    } catch (error) {
      console.error("Error refining reply:", error);
      alert("Failed to refine reply. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const buildReplyAllRecipients = () => {
    // For reply-all: To = original sender, CC = original To + original CC (minus yourself)
    const to = extractEmail(email.from);

    // Combine original To and CC recipients for the CC field
    const ccAddresses: string[] = [];

    // Add original To recipients
    if (email.to) {
      const toAddresses = email.to.split(",").map((addr) => addr.trim());
      ccAddresses.push(...toAddresses);
    }

    // Add original CC recipients
    if (email.cc) {
      const originalCc = email.cc.split(",").map((addr) => addr.trim());
      ccAddresses.push(...originalCc);
    }

    // Join CC addresses (the backend will filter out the current user)
    const cc = ccAddresses.length > 0 ? ccAddresses.join(", ") : undefined;

    return { to, cc };
  };

  const pushToGmail = async () => {
    if (!draft.trim()) return;

    setIsPushing(true);
    try {
      const { to, cc } = buildReplyAllRecipients();

      const response = await fetch("/api/drafts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspace: workspaceSlug,
          emailId: email.id,
          threadId: email.threadId,
          to,
          cc,
          subject: email.subject,
          content: draft,
          pushToGmail: true,
        }),
      });

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      alert("Draft saved to Gmail!");
    } catch (error) {
      console.error("Error pushing draft:", error);
      alert("Failed to push draft to Gmail. Please try again.");
    } finally {
      setIsPushing(false);
    }
  };

  const copyDraft = async () => {
    await navigator.clipboard.writeText(draft);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Email Header */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle className="text-lg">{email.subject || "(no subject)"}</CardTitle>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">
                  {extractName(email.from)}
                </span>
                <span>&lt;{extractEmail(email.from)}&gt;</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {formatDate(new Date(email.receivedAt))}
              </p>
            </div>
            {onClose && (
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[200px]">
            <div className="whitespace-pre-wrap text-sm">{email.body}</div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Reply Section */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Reply</CardTitle>
            {clientMatch && (
              <Badge variant="secondary">Client: {clientMatch}</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Context Input */}
          {showContextInput && (
            <div className="space-y-2">
              <Textarea
                placeholder="Add any additional context for the AI (e.g., 'mention the project deadline is next Friday')"
                value={additionalContext}
                onChange={(e) => setAdditionalContext(e.target.value)}
                rows={2}
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={generateReply} disabled={isGenerating}>
                  {isGenerating ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Generate with Context
                    </>
                  )}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowContextInput(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Generate Buttons */}
          {!showContextInput && !draft && (
            <div className="flex gap-2">
              <Button onClick={generateReply} disabled={isGenerating}>
                {isGenerating ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate Reply
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowContextInput(true)}
              >
                Add Context First
              </Button>
            </div>
          )}

          {/* Draft Editor */}
          {draft && (
            <div className="space-y-4">
              <Textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={10}
                className="font-mono text-sm"
              />

              {/* Refine Input */}
              {showRefineInput && (
                <div className="space-y-2">
                  <Textarea
                    placeholder="How would you like to change the reply? (e.g., 'make it more casual', 'add a thank you at the start')"
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    rows={2}
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={refineReply}
                      disabled={isGenerating || !feedback.trim()}
                    >
                      {isGenerating ? (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          Refining...
                        </>
                      ) : (
                        "Apply Changes"
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setShowRefineInput(false);
                        setFeedback("");
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              <Separator />

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2">
                <Button onClick={pushToGmail} disabled={isPushing}>
                  {isPushing ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Push to Gmail Drafts
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={copyDraft}>
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 mr-2" />
                      Copy
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowRefineInput(true)}
                  disabled={showRefineInput}
                >
                  <Edit2 className="h-4 w-4 mr-2" />
                  Refine with AI
                </Button>
                <Button
                  variant="ghost"
                  onClick={generateReply}
                  disabled={isGenerating}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Regenerate
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
