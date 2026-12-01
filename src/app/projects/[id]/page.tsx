const demoProjectIds = ['atlas-api', 'marketing-site', 'q4-research'];

/** Pre-renders demo project routes for the static export. */
export function generateStaticParams() {
  return demoProjectIds.map((id) => ({ id }));
}

export const dynamicParams = false;

export default function ProjectDetailPage() {
  return (
    <div className="p-6 md:p-8">
      <p className="label-caps">Project</p>
      <h1 className="mt-1 text-2xl font-semibold text-text">Project detail</h1>
      <p className="mt-2 text-sm text-muted">Board, list, calendar, and overview arrive next.</p>
    </div>
  );
}
