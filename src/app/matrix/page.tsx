import { EisenhowerMatrix } from "@/components/matrix/EisenhowerMatrix";

export const metadata = {
  title: "Eisenhower Matrix - Todoist",
};

export default function MatrixPage() {
  return (
    <div className="flex flex-col h-screen">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold text-gray-900">Eisenhower Matrix</h1>
        </div>
        <form action="/auth/logout" method="POST">
          <button
            type="submit"
            className="text-sm text-gray-500 hover:text-gray-700 px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            Sign out
          </button>
        </form>
      </header>
      <main className="flex-1 p-6 overflow-hidden">
        <EisenhowerMatrix />
      </main>
    </div>
  );
}
