import { ProjectDetailScreen } from '@/features/projects/ProjectDetailScreen';

const demoProjectIds = ['atlas-api', 'marketing-site', 'q4-research'];

/** Pre-renders demo project routes for the static export. */
export function generateStaticParams() {
  return demoProjectIds.map((id) => ({ id }));
}

export default function ProjectDetailPage({ params }: { params: { id: string } }) {
  return <ProjectDetailScreen projectId={params.id} />;
}
