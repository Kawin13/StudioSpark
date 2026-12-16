import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Clapperboard,
  ImagePlus,
  MonitorPlay,
  Music2,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { TITLE_SOFT_LIMIT } from '../../shared/releaseContract.js';
import {
  getTitleLengthStatus,
  truncateAtWordBoundary,
} from '../utils/resultWorkspace.js';
import { SegmentedControl } from './ui/SegmentedControl.jsx';
import { Spinner } from './ui/Spinner.jsx';
import { Eyebrow, MonoMeta, SectionHeading } from './ui/Typography.jsx';

const PREVIEW_MODE_OPTIONS = [
  { value: 'watch', label: 'Watch Page', icon: MonitorPlay },
  { value: 'search', label: 'Search Result', icon: Search },
];

const MAX_ARTWORK_BYTES = 15 * 1024 * 1024;

const ACCEPTED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/svg+xml',
]);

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
  brief = null,
  sessionKey = 'draft',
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
  const [artwork, setArtwork] = useState({
    url: null,
    fileName: '',
    status: 'idle', // 'idle' | 'loading' | 'loaded' | 'error'
    errorMessage: '',
  });
  const [isDragging, setIsDragging] = useState(false);
  const [isDescExpanded, setIsDescExpanded] = useState(false);

  const fileInputRef = useRef(null);
  const urlRef = useRef(null);
  const sessionResetKey = `${sessionKey}::${brief?.releaseType || releaseType}`;

  const revokeCurrentUrl = () => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      revokeCurrentUrl();
    };
  }, []);

  useEffect(() => {
    revokeCurrentUrl();
    setArtwork({
      url: null,
      fileName: '',
      status: 'idle',
      errorMessage: '',
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [sessionResetKey]);

  const applyThumbnailFile = (file) => {
    if (!file) {
      return;
    }

    const mime = String(file.type || '').toLowerCase();
    const isSupportedType =
      ACCEPTED_IMAGE_TYPES.has(mime) || (mime.startsWith('image/') && !mime.includes('heic'));

    if (!isSupportedType) {
      revokeCurrentUrl();
      setArtwork({
        url: null,
        fileName: file.name || '',
        status: 'error',
        errorMessage: 'Unsupported image format. Please choose a PNG, JPG, WebP, or GIF file.',
      });
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    if (file.size === 0 || file.size > MAX_ARTWORK_BYTES) {
      revokeCurrentUrl();
      setArtwork({
        url: null,
        fileName: file.name || '',
        status: 'error',
        errorMessage:
          file.size === 0
            ? 'Selected image file is empty. Please choose a valid PNG, JPG, or WebP file.'
            : 'Image file exceeds the 15 MB limit. Choose a smaller 16:9 image.',
      });
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    revokeCurrentUrl();
    const objectUrl = URL.createObjectURL(file);
    urlRef.current = objectUrl;
    setArtwork({
      url: objectUrl,
      fileName: file.name || 'thumbnail-image',
      status: 'loading',
      errorMessage: '',
    });
  };

  const handleFileChange = (event) => {
    applyThumbnailFile(event.target.files?.[0]);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    applyThumbnailFile(event.dataTransfer?.files?.[0]);
  };

  const handleImageLoad = () => {
    setArtwork((prev) =>
      prev.url ? { ...prev, status: 'loaded', errorMessage: '' } : prev
    );
  };

  const handleImageError = () => {
    revokeCurrentUrl();
    setArtwork((prev) => ({
      url: null,
      fileName: prev.fileName,
      status: 'error',
      errorMessage:
        'Could not render that image file. Try another PNG, JPG, WebP, or GIF file.',
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeArtwork = () => {
    revokeCurrentUrl();
    setArtwork({
      url: null,
      fileName: '',
      status: 'idle',
      errorMessage: '',
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const isMusic = releaseType === 'music';
  const rawActiveTitle = selectedTitle;
  const displayTitle = rawActiveTitle || recommendedTitle || '';
  const titleStatus = getTitleLengthStatus(rawActiveTitle);
  const channelLabel = creator?.trim() || 'StudioSpark Release';
  const initials = getInitials(creator, isMusic ? 'MS' : 'FL');

  const trimmedDesc = description.trim();
  const collapsedWatchDesc = truncateAtWordBoundary(trimmedDesc, 145);
  const hasLongDesc = collapsedWatchDesc.length < trimmedDesc.length;
  const searchTitle =
    displayTitle.length > TITLE_SOFT_LIMIT
      ? truncateAtWordBoundary(displayTitle, TITLE_SOFT_LIMIT)
      : displayTitle;
  const searchSnippet = truncateAtWordBoundary(trimmedDesc, 120);

  // Per official YouTube Help documentation:
  // Watch Page surfaces up to 3 description hashtags directly above the title;
  // additional hashtags appear inside the description body.
  // Search Result snippets do not display separate hashtag chip rows.
  const watchHeaderHashtags = hashtags.slice(0, 3);
  const watchBodyHashtags = hashtags.slice(3);

  const lengthToneClass =
    titleStatus.tone === 'error'
      ? 'font-medium text-[var(--status-error)]'
      : titleStatus.tone === 'warning'
        ? 'font-medium text-[var(--status-warning)]'
        : 'text-[var(--text-secondary)]';

  const hasArtworkUrl = Boolean(artwork.url) && artwork.status !== 'error';

  const renderThumbnailStage = (compact = false) => (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsDragging(false);
        }
      }}
      onDrop={handleDrop}
      className={`relative aspect-video w-full overflow-hidden rounded-[4px] border bg-[#1B1D21] transition-colors duration-150 ${
        isDragging
          ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/40'
          : 'border-[var(--border-strong)]'
      }`}
    >
      {hasArtworkUrl ? (
        <>
          <img
            src={artwork.url}
            alt="Uploaded 16:9 YouTube release thumbnail preview"
            onLoad={handleImageLoad}
            onError={handleImageError}
            className={`h-full w-full object-cover transition-opacity duration-150 ${
              artwork.status === 'loading' ? 'opacity-0' : 'opacity-100'
            }`}
          />
          {artwork.status === 'loading' ? (
            <div
              role="status"
              className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#1B1D21] text-[#F7F4EC]"
            >
              <Spinner size="md" label="Loading thumbnail preview" />
              <span className="studio-mono text-[11px] uppercase tracking-[0.06em] text-[#D6E2FF]">
                Rendering artwork...
              </span>
            </div>
          ) : null}
        </>
      ) : (
        <button
          type="button"
          onClick={openFilePicker}
          aria-label="Upload or drop 16:9 thumbnail artwork"
          className={`flex h-full w-full flex-col justify-between gap-2 text-left text-[#F7F4EC] transition-colors hover:bg-white/[0.04] ${
            compact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-6'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="studio-mono inline-flex items-center gap-1.5 rounded-[3px] border border-white/25 bg-white/10 px-2 py-0.5 text-[11px] uppercase tracking-[0.06em] text-[#FFFEFA]">
              {isMusic ? (
                <Music2 className="h-3 w-3 text-[#D6E2FF]" aria-hidden="true" />
              ) : (
                <Clapperboard className="h-3 w-3 text-[#D6E2FF]" aria-hidden="true" />
              )}
              <span>{isMusic ? 'Music Release' : 'Film Release'}</span>
            </span>
            <span className="studio-mono shrink-0 text-[11px] uppercase tracking-[0.06em] text-[#E6E4DC]">
              16:9 Frame
            </span>
          </div>

          <div className="my-auto max-w-[94%]">
            {artwork.status === 'error' ? (
              <div className="flex items-start gap-2 rounded-[4px] border border-[#ECC3C3]/40 bg-[#C74747]/20 p-2.5 text-[#FFFEFA]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD6D6]" aria-hidden="true" />
                <div>
                  <p className="text-[12.5px] font-semibold leading-snug text-[#FFFEFA]">
                    Artwork preview unavailable
                  </p>
                  <p className="mt-0.5 text-[11.5px] leading-snug text-[#FCEAEA]">
                    {artwork.errorMessage}
                  </p>
                </div>
              </div>
            ) : (
              <>
                {!compact ? (
                  <p className="studio-mono truncate text-[11px] uppercase tracking-[0.07em] text-[#D6E2FF]">
                    {genre || (isMusic ? 'Music Track' : 'Film Project')}
                  </p>
                ) : null}
                <p
                  className={`studio-display mt-1 leading-[1.12] text-[#FFFEFA] [overflow-wrap:anywhere] ${
                    compact
                      ? 'line-clamp-2 text-[17px]'
                      : 'line-clamp-2 text-[22px] sm:text-[28px]'
                  }`}
                >
                  {displayTitle || 'Upload 16:9 artwork'}
                </p>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-2">
            <span className="min-w-0 truncate text-[12px] text-[#E6E4DC]">{channelLabel}</span>
            <span className="studio-mono inline-flex items-center gap-1.5 rounded-[3px] border border-white/25 bg-white/15 px-2.5 py-1 text-[11px] font-medium text-[#FFFEFA]">
              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{compact ? 'Upload artwork' : 'Click or drop PNG, JPG, WebP'}</span>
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
      className="scroll-mt-24 border-t border-[var(--border-subtle)] pt-9"
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <SectionHeading id="heading-youtube-preview">YouTube release preview</SectionHeading>
          <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
            Illustrative publishing preview synced with your active export title, description, and
            hashtags.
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

      {/* StudioSpark Artwork Controls — intentionally separated outside the simulated YouTube card */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55 px-3.5 py-2.5">
        <div className="min-w-0 flex-1">
          <p className="studio-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-secondary)]">
            StudioSpark Thumbnail Controls
          </p>
          <p
            className={`mt-0.5 text-[12.5px] leading-[1.45] text-[var(--text-secondary)] ${
              artwork.status === 'error' ? '' : 'truncate'
            }`}
          >
            {artwork.status === 'error'
              ? artwork.errorMessage
              : hasArtworkUrl
                ? `Loaded: ${artwork.fileName} (kept in browser memory only)`
                : 'Upload a 16:9 image (PNG, JPG, WebP, or GIF) to preview your thumbnail.'}
          </p>
        </div>

        <div className="flex flex-wrap shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={openFilePicker}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-[12.5px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] sm:min-h-[34px]"
          >
            {hasArtworkUrl ? (
              <>
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Replace artwork</span>
              </>
            ) : (
              <>
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Upload artwork</span>
              </>
            )}
          </button>

          {hasArtworkUrl || artwork.status === 'error' ? (
            <button
              type="button"
              onClick={removeArtwork}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] border border-[var(--status-error-border)] bg-[var(--status-error-tint)] px-3 text-[12.5px] font-medium text-[var(--status-error)] transition-colors hover:bg-[var(--status-error-hover)] sm:min-h-[34px]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Remove</span>
            </button>
          ) : null}
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
        tabIndex={-1}
        aria-hidden="true"
        onChange={handleFileChange}
        className="sr-only"
      />

      {previewMode === 'search' ? (
        /* SEARCH RESULT PREVIEW MODE */
        <div className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-input)] p-4 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
            <Eyebrow tone="secondary">Search Result Preview</Eyebrow>
            <MonoMeta className={lengthToneClass}>{titleStatus.label}</MonoMeta>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[296px_minmax(0,1fr)] sm:items-start sm:gap-5">
            <div>{renderThumbnailStage(true)}</div>

            <div className="min-w-0">
              <p className="text-[17px] font-semibold leading-[1.35] text-[var(--text-primary)] [overflow-wrap:anywhere] sm:text-[18px]">
                {searchTitle || 'No export title selected'}
              </p>

              {titleStatus.hint ? (
                <p
                  className={`mt-1 text-[12px] font-medium ${
                    titleStatus.isOverHardLimit
                      ? 'text-[var(--status-error)]'
                      : 'text-[var(--status-warning)]'
                  }`}
                >
                  {titleStatus.hint}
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
            </div>
          </div>
        </div>
      ) : (
        /* WATCH PAGE PREVIEW MODE */
        <div className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-input)] p-4 sm:p-6">
          {renderThumbnailStage(false)}

          {/* Up to 3 hashtags surface above the video title on YouTube Watch Pages */}
          {watchHeaderHashtags.length > 0 ? (
            <div className="mt-3.5 flex flex-wrap gap-x-2 gap-y-1">
              {watchHeaderHashtags.map((tag) => (
                <span
                  key={tag}
                  className="text-[13px] font-medium text-[var(--accent-primary)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : null}

          {/* Live Editable Export Title */}
          <div className={watchHeaderHashtags.length > 0 ? 'mt-1.5' : 'mt-4'}>
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <Eyebrow tone="secondary">Watch Page Title (Editable)</Eyebrow>
              <MonoMeta className={lengthToneClass}>{titleStatus.label}</MonoMeta>
            </div>
            <AutoWrapPreviewTitle
              value={selectedTitle}
              disabled={isBusy}
              onChange={onEditSelectedTitle}
            />
            {titleStatus.hint ? (
              <p
                className={`mt-1 px-2 text-[12px] font-medium ${
                  titleStatus.isOverHardLimit
                    ? 'text-[var(--status-error)]'
                    : 'text-[var(--status-warning)]'
                }`}
              >
                {titleStatus.hint}
              </p>
            ) : null}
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
          </div>

          {/* Watch Page Description Drawer + Remaining Hashtags */}
          <div className="mt-3.5 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 sm:p-4">
            <p className="whitespace-pre-line text-[14px] leading-[1.65] text-[var(--text-primary)] [overflow-wrap:anywhere]">
              {trimmedDesc
                ? isDescExpanded || !hasLongDesc
                  ? trimmedDesc
                  : collapsedWatchDesc
                : 'Your YouTube description preview will appear here.'}
            </p>

            {(isDescExpanded || !hasLongDesc) && watchBodyHashtags.length > 0 ? (
              <div className="mt-2.5 flex flex-wrap gap-x-2 gap-y-1">
                {watchBodyHashtags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[13px] font-medium text-[var(--accent-primary)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}

            {hasLongDesc ? (
              <button
                type="button"
                aria-expanded={isDescExpanded}
                onClick={() => setIsDescExpanded((prev) => !prev)}
                className="mt-2 inline-flex min-h-[44px] items-center text-[13px] font-semibold text-[var(--accent-primary)] hover:underline sm:min-h-[32px]"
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
