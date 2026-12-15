import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Clapperboard, ImagePlus, MonitorPlay, Music2, Search, Upload, X } from 'lucide-react';
import { TITLE_HARD_LIMIT, TITLE_SOFT_LIMIT } from '../../shared/releaseContract.js';
import { truncateAtWordBoundary } from '../utils/resultWorkspace.js';
import { SegmentedControl } from './ui/SegmentedControl.jsx';
import { Eyebrow, MonoMeta, SectionHeading } from './ui/Typography.jsx';

const PREVIEW_MODE_OPTIONS = [
  { value: 'watch', label: 'Watch Page', icon: MonitorPlay },
  { value: 'search', label: 'Search Result', icon: Search },
];

function getInitials(name, fallback = 'SS') {
  const cleaned = String(name || '').trim();
  if (!cleaned) {
    return fallback;
  }
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function AutoWrapPreviewTitle({ value, disabled, onChange }) {
  const ref = useRef(null);

  const syncHeight = () => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  useLayoutEffect(() => {
    syncHeight();
  }, [value]);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => syncHeight());
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <textarea
      ref={ref}
      rows={1}
      aria-label="YouTube preview title"
      disabled={disabled}
      maxLength={120}
      value={value}
      placeholder="Select or enter an export title above..."
      onChange={(event) => onChange?.(event.target.value.replace(/[\r\n]+/g, ' '))}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          event.currentTarget.blur();
        }
      }}
      className="w-full resize-none overflow-hidden rounded-[4px] border border-transparent bg-transparent px-2 py-1 text-[17px] font-semibold leading-[1.35] text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:shadow-[var(--focus-ring-shadow)] focus:outline-none sm:text-[19px]"
    />
  );
}

export function YouTubePreview({
  selectedTitle = '',
  recommendedTitle = '',
  description = '',
  hashtags = [],
  releaseType = 'music',
  creator = '',
  genre = '',
  isBusy = false,
  onEditSelectedTitle,
}) {
  const [previewMode, setPreviewMode] = useState('watch');
  const [thumbnailUrl, setThumbnailUrl] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const fileInputRef = useRef(null);
  const urlRef = useRef(null);

  useEffect(() => {
    return () => {
      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current);
        urlRef.current = null;
      }
    };
  }, []);

  const applyThumbnailFile = (file) => {
    if (!file || !file.type?.startsWith('image/')) {
      return;
    }
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
    }
    const objectUrl = URL.createObjectURL(file);
    urlRef.current = objectUrl;
    setThumbnailUrl(objectUrl);
  };

  const handleFileChange = (event) => {
    applyThumbnailFile(event.target.files?.[0]);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    applyThumbnailFile(event.dataTransfer?.files?.[0]);
  };

  const clearThumbnail = () => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
    setThumbnailUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const isMusic = releaseType === 'music';
  const rawActiveTitle = selectedTitle;
  const displayTitle = rawActiveTitle || recommendedTitle || '';
  const titleLength = rawActiveTitle.trim().length;
  const channelLabel = creator?.trim() || 'StudioSpark Release';
  const initials = getInitials(creator, isMusic ? 'MS' : 'FL');

  const trimmedDesc = description.trim();
  const collapsedWatchDesc = truncateAtWordBoundary(trimmedDesc, 145);
  const hasLongDesc = collapsedWatchDesc.length < trimmedDesc.length;
  const searchTitle =
    displayTitle.length > TITLE_SOFT_LIMIT
      ? truncateAtWordBoundary(displayTitle, TITLE_SOFT_LIMIT)
      : displayTitle;
  const searchSnippet = truncateAtWordBoundary(trimmedDesc, 115);
  const shownTags = hashtags.slice(0, 4);

  const lengthToneClass =
    titleLength > TITLE_HARD_LIMIT
      ? 'text-[var(--status-error)] font-medium'
      : titleLength > TITLE_SOFT_LIMIT
        ? 'text-[var(--status-warning)] font-medium'
        : 'text-[var(--text-secondary)]';

  const renderThumbnailStage = (compact = false) => (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`relative aspect-video w-full overflow-hidden rounded-[4px] border bg-[#1A1B1E] transition-colors duration-150 ${
        isDragging ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/40' : 'border-[var(--border-strong)]'
      }`}
    >
      {thumbnailUrl ? (
        <>
          <img
            src={thumbnailUrl}
            alt="Custom uploaded release thumbnail preview"
            className="h-full w-full object-cover"
          />
          <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[4px] border border-white/20 bg-[#18181B]/85 px-3 text-[12px] font-medium text-white transition-colors hover:bg-[#18181B]"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Replace</span>
            </button>
            <button
              type="button"
              onClick={clearThumbnail}
              aria-label="Remove uploaded thumbnail"
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-[4px] border border-white/20 bg-[#18181B]/85 text-white transition-colors hover:bg-[var(--status-error)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </>
      ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          aria-label="Upload or drop 16:9 thumbnail artwork"
          className={`flex h-full w-full flex-col justify-between gap-2 text-left text-[#F7F4EC] transition-colors hover:bg-white/[0.03] ${
            compact ? 'p-3 sm:p-4' : 'p-4 sm:p-6'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="studio-mono inline-flex items-center gap-1.5 rounded-[3px] border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.08em] text-[#FFFEFA] sm:text-[11px]">
              {isMusic ? (
                <Music2 className="h-3 w-3 text-[#B7C8F6]" aria-hidden="true" />
              ) : (
                <Clapperboard className="h-3 w-3 text-[#B7C8F6]" aria-hidden="true" />
              )}
              <span>{isMusic ? 'Music Master' : 'Film Frame'}</span>
            </span>
            <span className="studio-mono shrink-0 text-[10px] uppercase tracking-[0.08em] text-white/75 sm:text-[11px]">
              16:9
            </span>
          </div>

          <div className="my-auto max-w-[94%]">
            {!compact ? (
              <p className="studio-mono truncate text-[10px] uppercase tracking-[0.09em] text-[#B7C8F6] sm:text-[11px]">
                {genre || (isMusic ? 'Music' : 'Film')}
              </p>
            ) : null}
            <p
              className={`studio-display line-clamp-2 text-[#FFFEFA] ${
                compact
                  ? 'text-[17px] leading-[1.15] sm:text-[19px]'
                  : 'mt-1 text-[20px] leading-[1.12] sm:text-[30px]'
              }`}
            >
              {displayTitle || 'Untitled Release'}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-white/15 pt-2">
            <span className="truncate text-[11px] font-medium text-white/85">{channelLabel}</span>
            <span className="inline-flex min-h-[28px] shrink-0 items-center gap-1.5 rounded-[3px] border border-white/25 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-[#FFFEFA]">
              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{compact ? 'Upload' : 'Click or drop 16:9 artwork'}</span>
            </span>
          </div>
        </button>
      )}
    </div>
  );

  return (
    <section
      id="section-youtube-preview"
      aria-labelledby="heading-youtube-preview"
      className="border-t border-[var(--border-subtle)] pt-9 scroll-mt-20"
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <SectionHeading id="heading-youtube-preview">YouTube release preview</SectionHeading>
          <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
            Illustrative preview synced to your active export title, description, and hashtags.
          </p>
        </div>

        <div className="w-full sm:w-[272px] sm:shrink-0">
          <SegmentedControl
            ariaLabel="YouTube preview mode"
            options={PREVIEW_MODE_OPTIONS}
            value={previewMode}
            onChange={setPreviewMode}
          />
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        tabIndex={-1}
        aria-hidden="true"
        onChange={handleFileChange}
        className="sr-only"
      />

      {previewMode === 'search' ? (
        /* SEARCH RESULT PREVIEW MODE */
        <div className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-input)] p-4 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
            <Eyebrow tone="secondary">Search Result Simulation</Eyebrow>
            <MonoMeta className={lengthToneClass}>
              {titleLength} / {TITLE_HARD_LIMIT} characters
              {titleLength > TITLE_SOFT_LIMIT && titleLength <= TITLE_HARD_LIMIT
                ? ' (shortens at ~70)'
                : ''}
            </MonoMeta>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[296px_minmax(0,1fr)] sm:items-start sm:gap-5">
            <div>{renderThumbnailStage(true)}</div>

            <div className="min-w-0">
              <p className="text-[17px] font-semibold leading-[1.35] text-[var(--text-primary)] [overflow-wrap:anywhere] sm:text-[18px]">
                {searchTitle || 'No export title selected'}
              </p>

              {titleLength > TITLE_SOFT_LIMIT ? (
                <p className="mt-1 text-[12px] font-medium text-[var(--status-warning)]">
                  Titles over {TITLE_SOFT_LIMIT} characters typically truncate in YouTube Search
                  (hard limit: {TITLE_HARD_LIMIT}).
                </p>
              ) : null}

              <div className="mt-2.5 flex items-center gap-2">
                <span
                  className="studio-mono flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--accent-border)] bg-[var(--accent-light)] text-[10px] font-semibold text-[var(--accent-primary)]"
                  aria-hidden="true"
                >
                  {initials}
                </span>
                <span className="truncate text-[13px] font-medium text-[var(--text-secondary)]">
                  {channelLabel}
                </span>
                <span className="text-[var(--border-strong)]" aria-hidden="true">
                  ·
                </span>
                <span className="truncate text-[12px] text-[var(--text-secondary)]">
                  {isMusic ? 'Music' : 'Film'}
                  {genre ? ` · ${genre}` : ''}
                </span>
              </div>

              <p className="mt-2.5 text-[13px] leading-[1.55] text-[var(--text-secondary)] [overflow-wrap:anywhere]">
                {searchSnippet || 'Description snippet appears here.'}
              </p>

              {shownTags.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-x-2 gap-y-1">
                  {shownTags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[12px] font-medium text-[var(--accent-primary)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : (
        /* WATCH PAGE PREVIEW MODE */
        <div className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-input)] p-4 sm:p-6">
          {renderThumbnailStage(false)}

          {/* Live Editable Export Title */}
          <div className="mt-4">
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <Eyebrow tone="secondary">Export Title (Editable)</Eyebrow>
              <MonoMeta className={lengthToneClass}>
                {titleLength} / {TITLE_HARD_LIMIT} characters
              </MonoMeta>
            </div>
            <AutoWrapPreviewTitle
              value={selectedTitle}
              disabled={isBusy}
              onChange={onEditSelectedTitle}
            />
          </div>

          {/* Channel & Release Metadata */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="studio-mono flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--accent-border)] bg-[var(--accent-light)] text-[12px] font-semibold text-[var(--accent-primary)]"
                aria-hidden="true"
              >
                {initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[14px] font-semibold text-[var(--text-primary)]">
                  {channelLabel}
                </p>
                <p className="truncate text-[12px] text-[var(--text-secondary)]">
                  {isMusic ? 'Music Release' : 'Film Release'}
                  {genre ? ` · ${genre}` : ''}
                </p>
              </div>
            </div>

            {thumbnailUrl ? (
              <button
                type="button"
                onClick={clearThumbnail}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--status-error)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear artwork</span>
              </button>
            ) : null}
          </div>

          {/* Watch Fold Description & Hashtags (flat hairline box, no double heavy framing) */}
          <div className="mt-3.5 pt-1">
            {shownTags.length > 0 ? (
              <div className="mb-2 flex flex-wrap gap-x-2 gap-y-1">
                {shownTags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[13px] font-medium text-[var(--accent-primary)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}

            <p className="whitespace-pre-line text-[14px] leading-[1.65] text-[var(--text-primary)] [overflow-wrap:anywhere]">
              {trimmedDesc
                ? isDescExpanded || !hasLongDesc
                  ? trimmedDesc
                  : collapsedWatchDesc
                : 'Your YouTube description preview will appear here.'}
            </p>

            {hasLongDesc ? (
              <button
                type="button"
                aria-expanded={isDescExpanded}
                onClick={() => setIsDescExpanded((prev) => !prev)}
                className="mt-2 inline-flex min-h-[36px] items-center text-[13px] font-semibold text-[var(--accent-primary)] hover:underline"
              >
                {isDescExpanded ? 'Show less' : '…more'}
              </button>
            ) : null}
          </div>
        </div>
      )}
    </section>
  );
}
