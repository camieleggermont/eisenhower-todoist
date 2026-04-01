"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { useProjects } from "@/hooks/useProjects";
import { getProjectColor } from "@/lib/project-color";

export function TopBarMatrixTitle() {
  const { projects } = useProjects();
  const searchParams = useSearchParams();
  const selectedProjectId = searchParams.get("project") || "";

  const selectedProject = useMemo(
    () => projects?.find((project) => project.id === selectedProjectId),
    [projects, selectedProjectId]
  );

  useEffect(() => {
    if (selectedProject) {
      document.title = `Eisenhower Matrix - ${selectedProject.name}`;
      return;
    }
    document.title = "Eisenhower Matrix - Todoist";
  }, [selectedProject]);

  return (
    <h1 className="text-sm font-bold text-white dark:text-gray-100 tracking-wide inline-flex items-center gap-2 min-w-0">
      <Link href="/matrix" className="hover:underline underline-offset-4 shrink-0">
        Eisenhower Matrix
      </Link>
      {selectedProject && (
        <>
          <span className="text-white/60">/</span>
          <span
            className="truncate"
            style={{ color: getProjectColor(selectedProject.color) }}
            title={selectedProject.name}
          >
            # {selectedProject.name}
          </span>
        </>
      )}
    </h1>
  );
}
