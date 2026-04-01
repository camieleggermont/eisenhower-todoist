import { getAccessToken } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function LandingPage() {
  const token = await getAccessToken();
  if (token) {
    redirect("/matrix");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between max-w-6xl mx-auto">
        <h1 className="text-xl font-bold text-gray-900">Eisenhower Matrix</h1>
        <a
          href="/auth/login"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors text-sm"
        >
          Connect with Todoist
        </a>
      </header>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
          Prioritize your Todoist tasks<br />
          with the Eisenhower Matrix
        </h2>
        <p className="text-lg text-gray-600 mb-10 max-w-2xl mx-auto">
          Visualize and organize your tasks by urgency and importance.
          Drag tasks between quadrants and changes sync back to Todoist automatically.
        </p>
        <a
          href="/auth/login"
          className="inline-flex px-8 py-3 bg-blue-600 text-white rounded-xl font-semibold text-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
        >
          Get Started — Connect with Todoist
        </a>
      </section>

      {/* Matrix Preview */}
      <section className="max-w-4xl mx-auto px-6 pb-16">
        <div className="grid grid-cols-2 gap-3 max-w-xl mx-auto">
          <div className="bg-red-100 rounded-xl p-4 border border-red-200">
            <h3 className="font-semibold text-red-900 text-sm">Do First</h3>
            <p className="text-xs text-red-700 mt-1">Urgent & Important</p>
          </div>
          <div className="bg-blue-100 rounded-xl p-4 border border-blue-200">
            <h3 className="font-semibold text-blue-900 text-sm">Schedule</h3>
            <p className="text-xs text-blue-700 mt-1">Important, Not Urgent</p>
          </div>
          <div className="bg-amber-100 rounded-xl p-4 border border-amber-200">
            <h3 className="font-semibold text-amber-900 text-sm">Delegate</h3>
            <p className="text-xs text-amber-700 mt-1">Urgent, Not Important</p>
          </div>
          <div className="bg-gray-100 rounded-xl p-4 border border-gray-200">
            <h3 className="font-semibold text-gray-700 text-sm">Eliminate</h3>
            <p className="text-xs text-gray-500 mt-1">Neither</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">
          How It Works
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-blue-600 font-bold text-lg">1</span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Connect</h3>
            <p className="text-sm text-gray-600">
              Sign in with your Todoist account. We only request read and write
              access to manage task labels.
            </p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-blue-600 font-bold text-lg">2</span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Pick a Project</h3>
            <p className="text-sm text-gray-600">
              Select any of your Todoist projects to see its tasks organized in
              the Eisenhower Matrix.
            </p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-blue-600 font-bold text-lg">3</span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Drag & Prioritize</h3>
            <p className="text-sm text-gray-600">
              Drag tasks between quadrants. The app sets <code className="bg-gray-100 px-1 rounded">urgent</code> and{" "}
              <code className="bg-gray-100 px-1 rounded">important</code> labels in Todoist automatically.
            </p>
          </div>
        </div>
      </section>

      {/* Instructions */}
      <section className="bg-white border-t border-gray-200">
        <div className="max-w-4xl mx-auto px-6 py-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Setup Instructions
          </h2>
          <div className="prose prose-gray max-w-none">
            <ol className="space-y-4 text-gray-700">
              <li>
                <strong>Click &quot;Connect with Todoist&quot;</strong> above to sign in with your
                Todoist account. You&apos;ll be redirected to Todoist to authorize the app.
              </li>
              <li>
                <strong>Grant access</strong> — the app requests &quot;Read and Write&quot; permission
                so it can read your tasks and update their labels when you drag them
                between quadrants.
              </li>
              <li>
                <strong>Select a project</strong> from the dropdown to view its tasks in the matrix.
              </li>
              <li>
                <strong>Organize your tasks</strong> by dragging them into the appropriate quadrant.
                Two labels are used:
                <ul className="mt-2 space-y-1">
                  <li>
                    <code className="bg-gray-100 px-1.5 py-0.5 rounded text-sm">urgent</code> — task
                    needs attention soon
                  </li>
                  <li>
                    <code className="bg-gray-100 px-1.5 py-0.5 rounded text-sm">important</code> — task
                    has high impact
                  </li>
                </ul>
              </li>
              <li>
                Labels are created automatically in your Todoist account if they
                don&apos;t exist yet. Your other labels are never modified.
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-6 text-center text-sm text-gray-500">
        <p>
          Eisenhower Matrix for Todoist — Your task data stays in Todoist. We don&apos;t
          store any of your data.
        </p>
      </footer>
    </div>
  );
}
