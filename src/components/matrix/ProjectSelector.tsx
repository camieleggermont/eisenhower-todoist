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
      <select disabled className="px-4 py-2 rounded-lg border border-gray-300 bg-gray-50 text-gray-400">
        <option>Loading projects...</option>
      </select>
    );
  }

  if (isError || !projects) {
    return (
      <select disabled className="px-4 py-2 rounded-lg border border-red-300 bg-red-50 text-red-500">
        <option>Failed to load projects</option>
      </select>
    );
  }

  return (
    <select
      value={selectedProjectId || ""}
      onChange={(e) => onSelect(e.target.value)}
      className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
    >
      <option value="" disabled>
        Select a project...
      </option>
      {projects.map((project) => (
        <option key={project.id} value={project.id}>
          {project.name}
        </option>
      ))}
    </select>
  );
}
