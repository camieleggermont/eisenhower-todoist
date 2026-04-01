"use client";

import { useProjects } from "@/hooks/useProjects";

interface ProjectSelectorProps {
  selectedProjectId: string | null;
  onSelect: (projectId: string) => void;
}

export function ProjectSelector({
  selectedProjectId,
  onSelect,
}: ProjectSelectorProps) {
  const { projects, isLoading, isError } = useProjects();

  if (isLoading) {
    return (
      <select disabled className="text-sm px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-400">
        <option>Loading...</option>
      </select>
    );
  }

  if (isError || !projects) {
    return (
      <select disabled className="text-sm px-3 py-1.5 rounded-lg border border-red-200 bg-white text-red-400">
        <option>Failed to load</option>
      </select>
    );
  }

  return (
    <select
      value={selectedProjectId || ""}
      onChange={(e) => onSelect(e.target.value)}
      className="text-sm px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#db4c3f]/20 focus:border-[#db4c3f]"
    >
      <option value="" disabled>
        Select a project...
      </option>
      {projects.map((project) => (
        <option key={project.id} value={project.id}>
          # {project.name}
        </option>
      ))}
    </select>
  );
}
