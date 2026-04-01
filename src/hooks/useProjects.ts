import useSWR from "swr";
import { TodoistProject } from "@/lib/types";

const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error("Failed to fetch");
    return res.json();
  });

export function useProjects() {
  const { data, error, isLoading } = useSWR<TodoistProject[]>(
    "/api/projects",
    fetcher
  );

  return {
    projects: data,
    isLoading,
    isError: !!error,
  };
}
