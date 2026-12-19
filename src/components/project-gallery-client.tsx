"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Box, Building2, CheckCircle2, LayoutGrid, Search, Tag, Users } from "lucide-react";
import { Project, VotingStatus } from "@/types/database";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { VoteButton } from "@/components/vote-button";

const ProjectExpo3D = dynamic(
  () => import("@/components/three/project-expo-3d").then((m) => m.ProjectExpo3D),
  { ssr: false }
);

interface ProjectGalleryClientProps {
  projects: Project[];
  votingStatus: VotingStatus;
  isRegistered: boolean;
  votedProjectName: string | null;
}

export function ProjectGalleryClient({
  projects,
  votingStatus,
  isRegistered,
  votedProjectName,
}: ProjectGalleryClientProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedCollege, setSelectedCollege] = useState("ALL");
  const [viewMode, setViewMode] = useState<"3d" | "grid">("3d");

  const categories = useMemo(() => {
    const set = new Set(projects.map((p) => p.category).filter(Boolean));
    return Array.from(set).sort();
  }, [projects]);

  const colleges = useMemo(() => {
    const set = new Set(projects.map((p) => p.college_name).filter(Boolean));
    return Array.from(set).sort();
  }, [projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (selectedCategory !== "ALL" && p.category !== selectedCategory) {
        return false;
      }
      if (selectedCollege !== "ALL" && p.college_name !== selectedCollege) {
        return false;
      }
      if (!q) return true;
      return (
        p.project_name.toLowerCase().includes(q) ||
        p.team_name.toLowerCase().includes(q) ||
        p.college_name.toLowerCase().includes(q) ||
        p.short_description.toLowerCase().includes(q) ||
        (p.project_code ?? "").toLowerCase().includes(q)
      );
    });
  }, [projects, search, selectedCategory, selectedCollege]);

  return (
    <div className="space-y-6">
      {votedProjectName && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <p className="font-semibold">Thank you! Your vote has been recorded.</p>
            <p className="text-xs text-emerald-800">
              You voted for <span className="font-semibold">{votedProjectName}</span>.
              Results will be announced after voting closes.
            </p>
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects, teams, IDs..."
            className="pl-9"
            aria-label="Search projects"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          aria-label="Filter by category"
          className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal"
        >
          <option value="ALL">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={selectedCollege}
          onChange={(e) => setSelectedCollege(e.target.value)}
          aria-label="Filter by college"
          className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal"
        >
          <option value="ALL">All Participating Colleges</option>
          {colleges.map((col) => (
            <option key={col} value={col}>
              {col}
            </option>
          ))}
        </select>
      </div>

      {/* Results count & View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium text-[#304B8E]/75">
          Showing {filtered.length} of {projects.length} approved innovations
        </p>
        <div className="inline-flex rounded-lg border border-[#304B8E]/20 bg-white p-1">
          <button
            type="button"
            onClick={() => setViewMode("3d")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              viewMode === "3d"
                ? "bg-[#304B8E] text-white"
                : "text-[#304B8E] hover:bg-[#F0EFE0]"
            }`}
          >
            <Box className="h-3.5 w-3.5" />
            3D Expo
          </button>
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              viewMode === "grid"
                ? "bg-[#304B8E] text-white"
                : "text-[#304B8E] hover:bg-[#F0EFE0]"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Grid View
          </button>
        </div>
      </div>

      {/* 3D Expo or Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="font-display text-base font-semibold text-navy">
            No matching projects found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search or selecting a different category or college.
          </p>
        </div>
      ) : viewMode === "3d" ? (
        <ProjectExpo3D projects={filtered} />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <Card key={project.id} className="flex flex-col overflow-hidden transition-shadow hover:shadow-md">
              <Link href={`/projects/${project.id}`} className="block">
                <div className="aspect-[16/10] w-full overflow-hidden bg-softgrey">
                  {project.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={project.image_url}
                      alt={project.project_name}
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs font-medium text-slate-400">
                      No Project Image
                    </div>
                  )}
                </div>
              </Link>

              <CardHeader className="pb-3">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="royal" className="gap-1">
                    <Tag className="h-3 w-3" />
                    {project.category}
                  </Badge>
                  {project.project_code && (
                    <span className="text-xs font-mono font-medium text-slate-500">
                      {project.project_code}
                    </span>
                  )}
                </div>
                <CardTitle>
                  <Link
                    href={`/projects/${project.id}`}
                    className="hover:text-royal transition-colors"
                  >
                    {project.project_name}
                  </Link>
                </CardTitle>
              </CardHeader>

              <CardContent className="flex-1 space-y-2.5 pb-4">
                <p className="line-clamp-3 text-sm text-slate-600">
                  {project.short_description}
                </p>
                <div className="space-y-1 pt-1 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="truncate font-medium text-slate-700">
                      {project.team_name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="truncate">{project.college_name}</span>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="flex flex-col gap-2 border-t border-slate-100 bg-softgrey/50 pt-4">
                <VoteButton
                  projectId={project.id}
                  projectName={project.project_name}
                  isRegistered={isRegistered}
                  votedProjectName={votedProjectName}
                  votingStatus={votingStatus}
                  compact
                />
                <Link
                  href={`/projects/${project.id}`}
                  className="text-xs font-medium text-royal hover:underline"
                >
                  View Full Details &amp; Demo
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
