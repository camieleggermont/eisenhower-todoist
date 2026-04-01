export interface ProjectHomepagePrefs {
  order: string[];
  hidden: string[];
}

const STORAGE_KEY = "eisenhower-project-homepage-prefs";
export const PROJECT_HOMEPAGE_PREFS_EVENT = "project-homepage-prefs-changed";

export function loadProjectHomepagePrefs(): ProjectHomepagePrefs {
  if (typeof window === "undefined") {
    return { order: [], hidden: [] };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { order: [], hidden: [] };
    }

    const parsed = JSON.parse(raw) as Partial<ProjectHomepagePrefs>;
    return {
      order: Array.isArray(parsed.order) ? parsed.order : [],
      hidden: Array.isArray(parsed.hidden) ? parsed.hidden : [],
    };
  } catch {
    return { order: [], hidden: [] };
  }
}

export function saveProjectHomepagePrefs(prefs: ProjectHomepagePrefs): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    window.dispatchEvent(new CustomEvent(PROJECT_HOMEPAGE_PREFS_EVENT));
  } catch {
    // Ignore storage failures.
  }
}
