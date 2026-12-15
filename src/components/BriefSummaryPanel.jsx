import { Clapperboard, Music2, Pencil, RotateCw } from 'lucide-react';
import { CUSTOM_CATEGORY_VALUE } from '../../shared/releaseContract.js';
import { Badge } from './ui/Badge.jsx';
import { Button } from './ui/Button.jsx';
import { Eyebrow } from './ui/Typography.jsx';

function resolveGenreDisplay(brief) {
  if (brief.genre === CUSTOM_CATEGORY_VALUE) {
    return brief.customGenre?.trim() || '';
  }
  return brief.genre?.trim() || '';
}

function SummaryRow({ label, value, placeholder = 'Not specified' }) {
  const hasValue = Boolean(value && value.trim());

  return (
    <div className="flex flex-col gap-1 py-2.5">
      <dt className="studio-mono text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
        {label}
      </dt>
      <dd
        className={`text-[14px] leading-[20px] [overflow-wrap:anywhere] ${
          hasValue
            ? 'font-medium text-[var(--text-primary)]'
            : 'italic text-[var(--text-muted)]'
        }`}
      >
        {hasValue ? value.trim() : placeholder}
      </dd>
    </div>
  );
}

export function LiveBriefSummary({ brief }) {
  const isMusic = brief.releaseType === 'music';
  const genreDisplay = resolveGenreDisplay(brief);

  return (
    <section
      aria-labelledby="live-brief-summary-heading"
      className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/65 p-5"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
        <Eyebrow id="live-brief-summary-heading" tone="muted">
          Live Brief Summary
        </Eyebrow>
        <Badge variant={isMusic ? 'music' : 'film'}>
          {isMusic ? (
            <Music2 className="h-3 w-3" aria-hidden="true" />
          ) : (
            <Clapperboard className="h-3 w-3" aria-hidden="true" />
          )}
          {isMusic ? 'Music' : 'Film'}
        </Badge>
      </div>

      <dl className="mt-1 divide-y divide-[var(--border-subtle)]">
        <SummaryRow label="Release Type" value={isMusic ? 'Music Release' : 'Film Release'} />
        <SummaryRow label="Release Title" value={brief.title} placeholder="Untitled release" />
        <SummaryRow label="Genre / Category" value={genreDisplay} placeholder="Select a genre" />
        <SummaryRow label="Mood / Tone" value={brief.mood} placeholder="Describe the mood" />
        <SummaryRow
          label="Target Audience"
          value={brief.targetAudience}
          placeholder="Define your audience"
        />
        <SummaryRow label="Language" value={brief.language} placeholder="Default (English)" />
        {brief.creator?.trim() ? (
          <SummaryRow
            label={isMusic ? 'Artist / Label' : 'Director / Studio'}
            value={brief.creator}
          />
        ) : null}
      </dl>
    </section>
  );
}

export function CompactBriefColumn({
  brief,
  isBusy = false,
  onEditBrief,
  onRegenerateAll,
}) {
  const isMusic = brief.releaseType === 'music';
  const genreDisplay = resolveGenreDisplay(brief);

  return (
    <aside
      aria-labelledby="compact-brief-heading"
      className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
        <Eyebrow id="compact-brief-heading" tone="muted">
          Release Brief
        </Eyebrow>
        <Badge variant={isMusic ? 'music' : 'film'}>
          {isMusic ? (
            <Music2 className="h-3 w-3" aria-hidden="true" />
          ) : (
            <Clapperboard className="h-3 w-3" aria-hidden="true" />
          )}
          {isMusic ? 'Music' : 'Film'}
        </Badge>
      </div>

      <dl className="mt-1 divide-y divide-[var(--border-subtle)]">
        <SummaryRow label="Release Title" value={brief.title} />
        <SummaryRow label="Genre / Category" value={genreDisplay} />
        <SummaryRow label="Mood / Tone" value={brief.mood} />
        <SummaryRow label="Target Audience" value={brief.targetAudience} />
        {brief.language?.trim() ? <SummaryRow label="Language" value={brief.language} /> : null}
        {brief.creator?.trim() ? (
          <SummaryRow
            label={isMusic ? 'Artist / Label' : 'Director / Studio'}
            value={brief.creator}
          />
        ) : null}
        {brief.releaseContext?.trim() ? (
          <SummaryRow label="Release Context" value={brief.releaseContext} />
        ) : null}
      </dl>

      <div className="mt-5 flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-4">
        <Button
          variant="secondary"
          icon={Pencil}
          fullWidth
          disabled={isBusy}
          onClick={onEditBrief}
        >
          Edit Brief
        </Button>
        <Button
          variant="ghost"
          icon={RotateCw}
          fullWidth
          disabled={isBusy}
          onClick={onRegenerateAll}
          className="h-[38px]"
        >
          Regenerate All
        </Button>
      </div>
    </aside>
  );
}
