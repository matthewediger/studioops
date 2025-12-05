"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Save, RefreshCw } from "lucide-react";
import type { StyleGuide } from "@/lib/db/schema";

interface StyleGuideFormProps {
  workspaceSlug: string;
  styleGuide: StyleGuide | null;
}

export function StyleGuideForm({ workspaceSlug, styleGuide }: StyleGuideFormProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    businessName: styleGuide?.businessName || "",
    senderTitle: styleGuide?.senderTitle || "",
    defaultTone: styleGuide?.defaultTone || "professional",
    signOff: styleGuide?.signOff || "Best regards",
    phrasesToUse: (styleGuide?.phrasesToUse || []).join("\n"),
    phrasesToAvoid: (styleGuide?.phrasesToAvoid || []).join("\n"),
    newClientGreeting: styleGuide?.newClientGreeting || "",
    returningClientGreeting: styleGuide?.returningClientGreeting || "",
    schedulingLink: (styleGuide?.boilerplate as { schedulingLink?: string })?.schedulingLink || "",
    standardCTAs: ((styleGuide?.boilerplate as { standardCTAs?: string[] })?.standardCTAs || []).join("\n"),
    customInstructions: styleGuide?.customInstructions || "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const response = await fetch("/api/settings/style-guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspace: workspaceSlug,
          ...formData,
          phrasesToUse: formData.phrasesToUse.split("\n").filter(Boolean),
          phrasesToAvoid: formData.phrasesToAvoid.split("\n").filter(Boolean),
          standardCTAs: formData.standardCTAs.split("\n").filter(Boolean),
        }),
      });

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      router.refresh();
    } catch (error) {
      console.error("Error saving style guide:", error);
      alert("Failed to save style guide. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>Style Guide</CardTitle>
          <CardDescription>
            Configure how AI generates replies for this workspace
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Basic Info */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="businessName">Business Name</Label>
              <Input
                id="businessName"
                value={formData.businessName}
                onChange={(e) => handleChange("businessName", e.target.value)}
                placeholder="Your Business Name"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="senderTitle">Sender Title</Label>
              <Input
                id="senderTitle"
                value={formData.senderTitle}
                onChange={(e) => handleChange("senderTitle", e.target.value)}
                placeholder="e.g., Project Manager, Creative Director"
              />
            </div>
          </div>

          {/* Tone and Sign-off */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="defaultTone">Default Tone</Label>
              <Select
                value={formData.defaultTone}
                onValueChange={(value) => handleChange("defaultTone", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select tone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="casual">Casual</SelectItem>
                  <SelectItem value="friendly-professional">
                    Friendly Professional
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                The overall voice for email communications
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="signOff">Sign-off</Label>
              <Input
                id="signOff"
                value={formData.signOff}
                onChange={(e) => handleChange("signOff", e.target.value)}
                placeholder="e.g., Best regards, Warmly"
              />
            </div>
          </div>

          {/* Greetings */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="newClientGreeting">New Client Greeting</Label>
              <Textarea
                id="newClientGreeting"
                value={formData.newClientGreeting}
                onChange={(e) => handleChange("newClientGreeting", e.target.value)}
                placeholder="How to greet new clients..."
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="returningClientGreeting">Returning Client Greeting</Label>
              <Textarea
                id="returningClientGreeting"
                value={formData.returningClientGreeting}
                onChange={(e) => handleChange("returningClientGreeting", e.target.value)}
                placeholder="How to greet returning clients..."
                rows={2}
              />
            </div>
          </div>

          {/* Phrases */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="phrasesToUse">Phrases to Use</Label>
              <Textarea
                id="phrasesToUse"
                value={formData.phrasesToUse}
                onChange={(e) => handleChange("phrasesToUse", e.target.value)}
                placeholder="One phrase per line..."
                rows={4}
              />
              <p className="text-xs text-muted-foreground">
                Preferred phrases to incorporate in replies
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phrasesToAvoid">Phrases to Avoid</Label>
              <Textarea
                id="phrasesToAvoid"
                value={formData.phrasesToAvoid}
                onChange={(e) => handleChange("phrasesToAvoid", e.target.value)}
                placeholder="One phrase per line..."
                rows={4}
              />
              <p className="text-xs text-muted-foreground">
                Phrases that should never appear in replies
              </p>
            </div>
          </div>

          {/* Boilerplate */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="schedulingLink">Scheduling Link</Label>
              <Input
                id="schedulingLink"
                value={formData.schedulingLink}
                onChange={(e) => handleChange("schedulingLink", e.target.value)}
                placeholder="https://calendly.com/..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="standardCTAs">Standard CTAs</Label>
              <Textarea
                id="standardCTAs"
                value={formData.standardCTAs}
                onChange={(e) => handleChange("standardCTAs", e.target.value)}
                placeholder="One CTA per line..."
                rows={3}
              />
            </div>
          </div>

          {/* Custom Instructions */}
          <div className="space-y-2">
            <Label htmlFor="customInstructions">Custom Instructions</Label>
            <Textarea
              id="customInstructions"
              value={formData.customInstructions}
              onChange={(e) => handleChange("customInstructions", e.target.value)}
              placeholder="Any additional guidelines for the AI..."
              rows={4}
            />
            <p className="text-xs text-muted-foreground">
              Additional context or rules for generating replies
            </p>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Style Guide
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
