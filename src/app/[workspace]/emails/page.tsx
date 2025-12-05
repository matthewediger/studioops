"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { EmailList, type Email } from "@/components/email-list";
import { EmailViewer } from "@/components/email-viewer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RefreshCw, Search, Mail } from "lucide-react";

export default function EmailsPage() {
  const params = useParams();
  const workspaceSlug = params.workspace as string;

  const [emails, setEmails] = useState<Email[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [query, setQuery] = useState("is:unread");
  const [searchInput, setSearchInput] = useState("");

  const fetchEmails = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/emails?workspace=${workspaceSlug}&query=${encodeURIComponent(query)}`
      );
      const data = await response.json();

      if (data.error) {
        console.error("Error fetching emails:", data.error);
        setEmails([]);
      } else {
        setEmails(data.emails || []);
      }
    } catch (error) {
      console.error("Error fetching emails:", error);
      setEmails([]);
    } finally {
      setIsLoading(false);
    }
  }, [workspaceSlug, query]);

  useEffect(() => {
    fetchEmails();
  }, [fetchEmails]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setQuery(searchInput.trim());
    }
  };

  const handleFilterChange = (value: string) => {
    setQuery(value);
    setSearchInput("");
  };

  const handleSelectEmail = async (email: Email) => {
    setSelectedEmail(email);

    // Mark as read
    if (!email.isRead) {
      try {
        await fetch(`/api/emails/${email.id}/read`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ workspace: workspaceSlug }),
        });

        // Update local state
        setEmails((prev) =>
          prev.map((e) => (e.id === email.id ? { ...e, isRead: true } : e))
        );
      } catch (error) {
        console.error("Error marking as read:", error);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Emails</h1>
          <p className="text-muted-foreground">
            Manage and respond to client emails
          </p>
        </div>
        <Button onClick={fetchEmails} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search emails (Gmail search syntax)"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>

        <Select value={query} onValueChange={handleFilterChange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="is:unread">Unread</SelectItem>
            <SelectItem value="is:starred">Starred</SelectItem>
            <SelectItem value="in:inbox">Inbox</SelectItem>
            <SelectItem value="newer_than:7d">Last 7 days</SelectItem>
            <SelectItem value="label:needs-reply">Needs Reply</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Email List and Viewer */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <EmailList
            emails={emails}
            isLoading={isLoading}
            onRefresh={fetchEmails}
            onSelectEmail={handleSelectEmail}
            selectedEmailId={selectedEmail?.id}
          />
        </div>

        <div>
          {selectedEmail ? (
            <EmailViewer
              email={selectedEmail}
              workspaceSlug={workspaceSlug}
              onClose={() => setSelectedEmail(null)}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-[400px] border rounded-lg bg-muted/20">
              <Mail className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                Select an email to view and respond
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
