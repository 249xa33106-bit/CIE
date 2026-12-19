"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Activity,
  Award,
  CheckCircle2,
  Download,
  FolderKanban,
  LogOut,
  Pause,
  Play,
  Plus,
  QrCode,
  ShieldAlert,
  Square,
  Trophy,
  Users,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  AdminUser,
  AuditLog,
  EventSettings,
  Project,
  Voter,
  VotingStatus,
} from "@/types/database";
import { formatDateTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { VotingStatusBadge } from "@/components/voting-status-badge";

type TabId =
  | "overview"
  | "projects"
  | "voters"
  | "voting"
  | "results"
  | "audit"
  | "qr";

interface AdminDashboardClientProps {
  admin: AdminUser;
  initialSettings: EventSettings | null;
  initialProjects: Project[];
  initialVoters: Voter[];
  initialVotes: { project_id: string }[];
  initialAuditLogs: AuditLog[];
  appUrl: string;
}

export function AdminDashboardClient({
  admin,
  initialSettings,
  initialProjects,
  initialVoters,
  initialVotes,
  initialAuditLogs,
  appUrl,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [votingStatus, setVotingStatus] = useState<VotingStatus>(
    initialSettings?.voting_status ?? "NOT_STARTED"
  );
  const [statusBusy, setStatusBusy] = useState(false);

  // Project filters & modal
  const [projectSearch, setProjectSearch] = useState("");
  const [showAddProject, setShowAddProject] = useState(false);
  const [newProject, setNewProject] = useState({
    project_code: "",
    project_name: "",
    team_name: "",
    college_name: "",
    department: "",
    category: "AI & Machine Learning",
    short_description: "",
    problem_statement: "",
    proposed_solution: "",
    image_url: "",
    demo_url: "",
    website_url: "",
  });
  const [projectSaving, setProjectSaving] = useState(false);
  const [projectError, setProjectError] = useState<string | null>(null);

  // Voter filters
  const [voterSearch, setVoterSearch] = useState("");
  const [voterRoleFilter, setVoterRoleFilter] = useState("ALL");
  const [voterCollegeFilter, setVoterCollegeFilter] = useState("ALL");

  const participatingColleges = useMemo(() => {
    const set = new Set(projects.map((p) => p.college_name).filter(Boolean));
    return set.size;
  }, [projects]);

  const voterColleges = useMemo(() => {
    const set = new Set(initialVoters.map((v) => v.college_name).filter(Boolean));
    return Array.from(set).sort();
  }, [initialVoters]);

  const filteredProjects = useMemo(() => {
    const q = projectSearch.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.project_name.toLowerCase().includes(q) ||
        p.team_name.toLowerCase().includes(q) ||
        p.college_name.toLowerCase().includes(q) ||
        (p.project_code ?? "").toLowerCase().includes(q)
    );
  }, [projects, projectSearch]);

  const filteredVoters = useMemo(() => {
    const q = voterSearch.trim().toLowerCase();
    return initialVoters.filter((v) => {
      if (voterRoleFilter !== "ALL" && v.role !== voterRoleFilter) return false;
      if (voterCollegeFilter !== "ALL" && v.college_name !== voterCollegeFilter)
        return false;
      if (!q) return true;
      return (
        v.full_name.toLowerCase().includes(q) ||
        v.college_name.toLowerCase().includes(q)
      );
    });
  }, [initialVoters, voterSearch, voterRoleFilter, voterCollegeFilter]);

  // Results aggregation
  const resultsData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const v of initialVotes) {
      counts.set(v.project_id, (counts.get(v.project_id) ?? 0) + 1);
    }
    return projects
      .map((p) => ({
        ...p,
        votes: counts.get(p.id) ?? 0,
      }))
      .sort((a, b) => b.votes - a.votes);
  }, [projects, initialVotes]);

  const roleBreakdown = useMemo(() => {
    const map = { Student: 0, Faculty: 0, Other: 0 };
    for (const v of initialVoters) {
      if (v.role in map) map[v.role] += 1;
    }
    return map;
  }, [initialVoters]);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  async function handleStatusChange(nextStatus: VotingStatus) {
    setStatusBusy(true);
    try {
      const res = await fetch("/api/admin/voting-status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voting_status: nextStatus }),
      });
      if (res.ok) {
        setVotingStatus(nextStatus);
        router.refresh();
      }
    } finally {
      setStatusBusy(false);
    }
  }

  async function handleProjectPatch(
    id: string,
    patch: Partial<Pick<Project, "approval_status" | "is_active">>
  ) {
    const res = await fetch(`/api/admin/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const { project } = await res.json();
      setProjects((prev) => prev.map((p) => (p.id === id ? project : p)));
      router.refresh();
    }
  }

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    setProjectError(null);
    setProjectSaving(true);
    try {
      const res = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newProject,
          approval_status: "approved",
          is_active: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setProjectError(data.error || "Failed to create project");
        setProjectSaving(false);
        return;
      }
      setProjects((prev) => [data.project, ...prev]);
      setShowAddProject(false);
      setNewProject({
        project_code: "",
        project_name: "",
        team_name: "",
        college_name: "",
        department: "",
        category: "AI & Machine Learning",
        short_description: "",
        problem_statement: "",
        proposed_solution: "",
        image_url: "",
        demo_url: "",
        website_url: "",
      });
      setProjectSaving(false);
      router.refresh();
    } catch {
      setProjectError("Network error");
      setProjectSaving(false);
    }
  }

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: "overview", label: "Overview", icon: <Activity className="h-4 w-4" /> },
    { id: "projects", label: "Projects", icon: <FolderKanban className="h-4 w-4" /> },
    { id: "voters", label: "Voters", icon: <Users className="h-4 w-4" /> },
    { id: "voting", label: "Voting Control", icon: <Play className="h-4 w-4" /> },
    { id: "results", label: "Results", icon: <Trophy className="h-4 w-4" /> },
    { id: "audit", label: "Audit Logs", icon: <ShieldAlert className="h-4 w-4" /> },
    { id: "qr", label: "QR Code", icon: <QrCode className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-softgrey">
      {/* Top Bar */}
      <header className="border-b border-slate-200 bg-navy text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Award className="h-6 w-6 text-gold" />
            <div>
              <span className="font-display text-sm font-bold sm:text-base">
                IGNITE 2027 Admin
              </span>
              <span className="block text-[11px] text-slate-300">
                Signed in as {admin.name} ({admin.role})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-medium text-slate-300 hover:text-white"
            >
              Public Site
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={handleSignOut}
              className="border-slate-600 bg-transparent text-white hover:bg-navy-700 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? "border-royal text-royal"
                  : "border-transparent text-slate-600 hover:text-navy"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="font-display text-2xl font-bold text-navy">
                Dashboard Overview
              </h1>
              <VotingStatusBadge status={votingStatus} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium uppercase text-slate-500">
                    Registered Projects
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-display text-3xl font-bold text-navy">
                    {projects.length}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium uppercase text-slate-500">
                    Registered Voters
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-display text-3xl font-bold text-navy">
                    {initialVoters.length}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium uppercase text-slate-500">
                    Total Valid Votes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-display text-3xl font-bold text-royal">
                    {initialVotes.length}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium uppercase text-slate-500">
                    Participating Colleges
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-display text-3xl font-bold text-navy">
                    {participatingColleges}
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recent Administrative Activity</CardTitle>
              </CardHeader>
              <CardContent>
                {initialAuditLogs.length === 0 ? (
                  <p className="text-sm text-slate-500">No activity recorded yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100 text-sm">
                    {initialAuditLogs.slice(0, 8).map((log) => (
                      <div
                        key={log.id}
                        className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:items-center"
                      >
                        <div>
                          <span className="font-medium text-navy">{log.action}</span>{" "}
                          <span className="text-slate-500">
                            ({log.entity_type})
                          </span>
                        </div>
                        <span className="text-xs text-slate-400">
                          {formatDateTime(log.created_at)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* PROJECTS TAB */}
        {activeTab === "projects" && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <h1 className="font-display text-2xl font-bold text-navy">
                Project Management
              </h1>
              <Button onClick={() => setShowAddProject((v) => !v)}>
                <Plus className="h-4 w-4" />
                {showAddProject ? "Close Form" : "Add Project"}
              </Button>
            </div>

            {showAddProject && (
              <Card>
                <CardHeader>
                  <CardTitle>Add New Project</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateProject} className="grid gap-4 sm:grid-cols-2">
                    {projectError && (
                      <div className="sm:col-span-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                        {projectError}
                      </div>
                    )}
                    <Input
                      placeholder="Project Code (e.g. IGN-004)"
                      value={newProject.project_code}
                      onChange={(e) =>
                        setNewProject({ ...newProject, project_code: e.target.value })
                      }
                    />
                    <Input
                      required
                      placeholder="Project Title *"
                      value={newProject.project_name}
                      onChange={(e) =>
                        setNewProject({ ...newProject, project_name: e.target.value })
                      }
                    />
                    <Input
                      required
                      placeholder="Team Name *"
                      value={newProject.team_name}
                      onChange={(e) =>
                        setNewProject({ ...newProject, team_name: e.target.value })
                      }
                    />
                    <Input
                      required
                      placeholder="College Name *"
                      value={newProject.college_name}
                      onChange={(e) =>
                        setNewProject({ ...newProject, college_name: e.target.value })
                      }
                    />
                    <Input
                      required
                      placeholder="Department *"
                      value={newProject.department}
                      onChange={(e) =>
                        setNewProject({ ...newProject, department: e.target.value })
                      }
                    />
                    <Input
                      required
                      placeholder="Category *"
                      value={newProject.category}
                      onChange={(e) =>
                        setNewProject({ ...newProject, category: e.target.value })
                      }
                    />
                    <Input
                      placeholder="Image URL (optional)"
                      value={newProject.image_url}
                      onChange={(e) =>
                        setNewProject({ ...newProject, image_url: e.target.value })
                      }
                    />
                    <Input
                      placeholder="Demo Video URL (optional)"
                      value={newProject.demo_url}
                      onChange={(e) =>
                        setNewProject({ ...newProject, demo_url: e.target.value })
                      }
                    />
                    <Input
                      className="sm:col-span-2"
                      placeholder="Website / GitHub URL (optional)"
                      value={newProject.website_url}
                      onChange={(e) =>
                        setNewProject({ ...newProject, website_url: e.target.value })
                      }
                    />
                    <textarea
                      required
                      rows={2}
                      placeholder="Short Description *"
                      value={newProject.short_description}
                      onChange={(e) =>
                        setNewProject({
                          ...newProject,
                          short_description: e.target.value,
                        })
                      }
                      className="sm:col-span-2 rounded-lg border border-slate-300 p-3 text-sm"
                    />
                    <textarea
                      required
                      rows={2}
                      placeholder="Problem Statement *"
                      value={newProject.problem_statement}
                      onChange={(e) =>
                        setNewProject({
                          ...newProject,
                          problem_statement: e.target.value,
                        })
                      }
                      className="sm:col-span-2 rounded-lg border border-slate-300 p-3 text-sm"
                    />
                    <textarea
                      required
                      rows={2}
                      placeholder="Proposed Solution *"
                      value={newProject.proposed_solution}
                      onChange={(e) =>
                        setNewProject({
                          ...newProject,
                          proposed_solution: e.target.value,
                        })
                      }
                      className="sm:col-span-2 rounded-lg border border-slate-300 p-3 text-sm"
                    />
                    <div className="sm:col-span-2">
                      <Button type="submit" disabled={projectSaving}>
                        {projectSaving ? "Saving..." : "Save & Approve Project"}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            <Input
              placeholder="Search projects by title, team, college, or ID..."
              value={projectSearch}
              onChange={(e) => setProjectSearch(e.target.value)}
            />

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-softgrey text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Project</th>
                    <th className="px-4 py-3">College</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProjects.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3">
                        <div className="font-medium text-navy">{p.project_name}</div>
                        <div className="text-xs text-slate-500">
                          {p.team_name} &middot; {p.category}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{p.college_name}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <Badge
                            variant={
                              p.approval_status === "approved"
                                ? "success"
                                : p.approval_status === "rejected"
                                ? "destructive"
                                : "warning"
                            }
                          >
                            {p.approval_status}
                          </Badge>
                          {!p.is_active && <Badge variant="outline">Inactive</Badge>}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-1.5">
                          {p.approval_status !== "approved" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                handleProjectPatch(p.id, { approval_status: "approved" })
                              }
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                              Approve
                            </Button>
                          )}
                          {p.approval_status !== "rejected" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                handleProjectPatch(p.id, { approval_status: "rejected" })
                              }
                            >
                              <XCircle className="h-3.5 w-3.5 text-red-600" />
                              Reject
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              handleProjectPatch(p.id, { is_active: !p.is_active })
                            }
                          >
                            {p.is_active ? "Deactivate" : "Activate"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VOTERS TAB */}
        {activeTab === "voters" && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <h1 className="font-display text-2xl font-bold text-navy">
                Voter Management ({filteredVoters.length})
              </h1>
              <Button asChild variant="outline">
                <a href="/api/admin/voters/export">
                  <Download className="h-4 w-4" />
                  Export Voters CSV
                </a>
              </Button>
            </div>

            <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
              <Input
                placeholder="Search by name or college..."
                value={voterSearch}
                onChange={(e) => setVoterSearch(e.target.value)}
              />
              <select
                value={voterRoleFilter}
                onChange={(e) => setVoterRoleFilter(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy"
              >
                <option value="ALL">All Roles</option>
                <option value="Student">Student</option>
                <option value="Faculty">Faculty</option>
                <option value="Other">Other</option>
              </select>
              <select
                value={voterCollegeFilter}
                onChange={(e) => setVoterCollegeFilter(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy"
              >
                <option value="ALL">All Colleges</option>
                {voterColleges.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-softgrey text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">College</th>
                    <th className="px-4 py-3">Role / Year</th>
                    <th className="px-4 py-3">Flags</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredVoters.map((v) => (
                    <tr key={v.id}>
                      <td className="px-4 py-3 font-medium text-navy">{v.full_name}</td>
                      <td className="px-4 py-3 text-slate-600">{v.college_name}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {v.role} &middot; {v.academic_year}
                      </td>
                      <td className="px-4 py-3">
                        {v.is_duplicate_flagged ? (
                          <Badge variant="warning">Possible Duplicate</Badge>
                        ) : (
                          <Badge variant="outline">Normal</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VOTING CONTROL TAB */}
        {activeTab === "voting" && (
          <div className="space-y-6">
            <h1 className="font-display text-2xl font-bold text-navy">
              Voting Lifecycle Control
            </h1>
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <CardTitle>Current Voting Status</CardTitle>
                  <VotingStatusBadge status={votingStatus} />
                </div>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-3">
                <Button
                  disabled={statusBusy || votingStatus === "VOTING_OPEN"}
                  onClick={() => handleStatusChange("VOTING_OPEN")}
                >
                  <Play className="h-4 w-4" />
                  {votingStatus === "VOTING_PAUSED" ? "Resume Voting" : "Start Voting"}
                </Button>
                <Button
                  variant="outline"
                  disabled={statusBusy || votingStatus !== "VOTING_OPEN"}
                  onClick={() => handleStatusChange("VOTING_PAUSED")}
                >
                  <Pause className="h-4 w-4" />
                  Pause Voting
                </Button>
                <Button
                  variant="destructive"
                  disabled={statusBusy || votingStatus === "VOTING_CLOSED"}
                  onClick={() => handleStatusChange("VOTING_CLOSED")}
                >
                  <Square className="h-4 w-4" />
                  Close Voting
                </Button>
                <Button
                  variant="gold"
                  disabled={statusBusy || votingStatus === "RESULTS_PUBLISHED"}
                  onClick={() => handleStatusChange("RESULTS_PUBLISHED")}
                >
                  <Trophy className="h-4 w-4" />
                  Publish Results
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* RESULTS TAB */}
        {activeTab === "results" && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <h1 className="font-display text-2xl font-bold text-navy">
                Results &amp; Analytics
              </h1>
              <Button asChild variant="outline">
                <a href="/api/admin/results/export">
                  <Download className="h-4 w-4" />
                  Export Results CSV
                </a>
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs uppercase text-slate-500">
                    Student Voters
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-2xl font-bold text-navy">
                  {roleBreakdown.Student}
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs uppercase text-slate-500">
                    Faculty Voters
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-2xl font-bold text-navy">
                  {roleBreakdown.Faculty}
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs uppercase text-slate-500">
                    Other Visitors
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-2xl font-bold text-navy">
                  {roleBreakdown.Other}
                </CardContent>
              </Card>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-softgrey text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Rank</th>
                    <th className="px-4 py-3">Project</th>
                    <th className="px-4 py-3">College</th>
                    <th className="px-4 py-3 text-right">Votes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {resultsData.map((item, idx) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 font-semibold text-navy">#{idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-navy">{item.project_name}</div>
                        <div className="text-xs text-slate-500">{item.team_name}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{item.college_name}</td>
                      <td className="px-4 py-3 text-right font-bold text-royal">
                        {item.votes}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* AUDIT LOGS TAB */}
        {activeTab === "audit" && (
          <div className="space-y-6">
            <h1 className="font-display text-2xl font-bold text-navy">Audit Logs</h1>
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-softgrey text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Entity</th>
                    <th className="px-4 py-3">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {initialAuditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="px-4 py-3 font-medium text-navy">{log.action}</td>
                      <td className="px-4 py-3 text-slate-600">{log.entity_type}</td>
                      <td className="px-4 py-3 text-slate-500">
                        {formatDateTime(log.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* QR CODE TAB */}
        {activeTab === "qr" && (
          <div className="space-y-6">
            <h1 className="font-display text-2xl font-bold text-navy">
              Public Voting QR Code
            </h1>
            <Card className="max-w-lg">
              <CardHeader>
                <CardTitle>Print-Ready QR Code</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-slate-600">
                  Points to:{" "}
                  <span className="font-mono text-xs font-semibold text-navy">
                    {appUrl}
                  </span>
                </p>
                <div className="flex justify-center rounded-xl border border-slate-200 bg-white p-6">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/api/qr?format=png"
                    alt="IGNITE 2027 Voting QR Code"
                    className="h-56 w-56"
                  />
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button asChild>
                    <a href="/api/qr?format=png" download="ignite-2027-voting-qr.png">
                      <Download className="h-4 w-4" />
                      Download PNG
                    </a>
                  </Button>
                  <Button asChild variant="outline">
                    <a href="/api/qr?format=svg" download="ignite-2027-voting-qr.svg">
                      <Download className="h-4 w-4" />
                      Download SVG
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
