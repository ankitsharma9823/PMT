import type { Priority } from '@/types';
import { Badge } from '@/components/ui/Badge';

const priorityInfo: Record<
  Priority,
  { glyph: string; label: string; tone: 'neutral' | 'info' | 'warning' | 'danger' }
> = {
  low: { glyph: '◆', label: 'Low', tone: 'neutral' },
  medium: { glyph: '◆◆', label: 'Medium', tone: 'info' },
  high: { glyph: '▲', label: 'High', tone: 'warning' },
  urgent: { glyph: '!!', label: 'Urgent', tone: 'danger' },
};

/** Priority chip with a glyph and word, never color alone. */
export function PriorityBadge({ priority }: { priority: Priority }) {
  const info = priorityInfo[priority];
  return (
    <Badge tone={info.tone}>
      <span aria-hidden="true">{info.glyph}</span>
      {info.label}
    </Badge>
  );
}

const statusGlyph = (title: string) => {
  const normalized = title.toLowerCase();
  if (normalized.includes('done')) return '✓';
  if (normalized.includes('progress')) return '◐';
  if (normalized.includes('review')) return '◇';
  return '□';
};

/** Column status chip with a glyph and the column title. */
export function StatusBadge({ title }: { title: string }) {
  return (
    <Badge>
      <span aria-hidden="true">{statusGlyph(title)}</span>
      {title}
    </Badge>
  );
}
