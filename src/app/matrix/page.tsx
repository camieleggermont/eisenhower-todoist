import { EisenhowerMatrix } from "@/components/matrix/EisenhowerMatrix";
import { ThemeToggle } from "@/components/ThemeToggle";
import { TopBarProjectSelector } from "@/components/matrix/TopBarProjectSelector";
import { TopBarMatrixTitle } from "@/components/matrix/TopBarMatrixTitle";

export const metadata = {
  title: "Eisenhower Matrix - Todoist",
};

export default function MatrixPage() {
  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-[#1e1e1e]">
      <header className="bg-[#db4c3f] dark:bg-[#2d2d2d] px-4 py-2 flex items-center justify-between shrink-0">
        <TopBarMatrixTitle />
        <div className="flex items-center gap-2">
          <TopBarProjectSelector />
          <ThemeToggle />
          <form action="/auth/logout" method="POST">
            <button
              type="submit"
              className="text-xs text-white/80 hover:text-white px-2 py-1 rounded transition-colors"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main className="flex-1 p-3 overflow-hidden min-h-0">
        <EisenhowerMatrix />
      </main>
    </div>
  );
}
