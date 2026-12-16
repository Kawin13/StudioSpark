import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  Check,
  Clapperboard,
  Copy,
  Download,
  Hash,
  Music2,
  Pencil,
  Plus,
  RotateCw,
  X,
} from 'lucide-react';
import {
  TITLE_HARD_LIMIT,
  TITLE_SOFT_LIMIT,
  TITLE_STRATEGIES,
} from '../../shared/releaseContract.js';
import {
  formatFullResultPackage,
  getSelectedTitle,
  getTitleLengthStatus,
  MAX_USER_HASHTAGS,
} from '../utils/resultWorkspace.js';
import { formatSheetNumber } from '../utils/storage.js';
import { ErrorState } from './ErrorState.jsx';
import { Badge } from './ui/Badge.jsx';
import { Button } from './ui/Button.jsx';
import { IconButton } from './ui/IconButton.jsx';
import { Spinner } from './ui/Spinner.jsx';
import { BodyText, Eyebrow, MonoMeta, SectionHeading } from './ui/Typography.jsx';
import { YouTubePreview } from './YouTubePreview.jsx';

function CopyActionButton({
  text,
  label = 'Copy',
  copySubject = 'Content',
  variant = 'ghost',
  disabled = false,
  className = '',
  onCopied,
  onCopyError,
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    if (disabled || !text) {
      return;
    }
    try {
      if (!navigator?.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onCopied?.(copySubject);
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      onCopyError?.('Clipboard unavailable — copy manually with Ctrl+C.');
    }
  };

  return (
    <Button
      variant={variant}
      icon={copied ? Check : Copy}
      disabled={disabled || !text}
      onClick={handleCopy}
      className={`${
        variant === 'ghost' ? 'h-[40px] px-2.5 text-[12px] sm:h-[32px]' : ''
      } ${copied ? 'text-[var(--status-success)]' : ''} ${className}`}
    >
      {copied ? 'Copied' : label}
    </Button>
  );
}

function AutoWrapTitleInput({
  inputRef,
  index,
  value,
  disabled,
  onChange,
}) {
  const localRef = useRef(null);

  const assignRef = (el) => {
    localRef.current = el;
    if (typeof inputRef === 'function') {
      inputRef(el);
    }
  };

  const syncHeight = () => {
    const el = localRef.current;
    if (!el) {
      return;
    }
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  useLayoutEffect(() => {
    syncHeight();
  }, [value]);

  useEffect(() => {
    const el = localRef.current;
    if (!el || typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const observer = new ResizeObserver(() => syncHeight());
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <textarea
      ref={assignRef}
      rows={1}
      aria-label={`Edit title option ${index + 1}`}
      maxLength={120}
      disabled={disabled}
      value={value}
      onChange={(event) => {
        const sanitized = event.target.value.replace(/[\r\n]+/g, ' ');
        onChange(sanitized);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          event.currentTarget.blur();
        }
      }}
      className="min-w-0 w-full resize-none overflow-hidden rounded-[4px] border border-transparent bg-transparent px-2 py-1 text-[15.5px] font-medium leading-[1.48] text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:shadow-[var(--focus-ring-shadow)] focus:outline-none disabled:text-[var(--text-disabled)] sm:text-[16.5px]"
    />
  );
}

function AutoSizeDescriptionTextarea({
  value,
  disabled,
  isRefreshing,
  onChange,
}) {
  const ref = useRef(null);

  const syncHeight = () => {
    const el = ref.current;
    if (!el) {
      return;
    }
    el.style.height = 'auto';
    const clamped = Math.min(Math.max(el.scrollHeight, 148), 520);
    el.style.height = `${clamped}px`;
  };

  useLayoutEffect(() => {
    syncHeight();
  }, [value]);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const observer = new ResizeObserver(() => syncHeight());
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <textarea
      ref={ref}
      aria-label="YouTube description"
      disabled={disabled}
      value={value}
      onChange={onChange}
      className={`w-full min-h-[148px] max-h-[520px] resize-y rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-input)]/75 p-4 text-[15px] leading-[1.72] text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--border-strong)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:shadow-[var(--focus-ring-shadow)] focus:outline-none disabled:bg-[var(--bg-secondary)] disabled:text-[var(--text-disabled)] sm:p-5 sm:text-[16px] ${
        isRefreshing ? 'opacity-55' : ''
      }`}
    />
  );
}

const REGEN_LABELS = {
  all: 'Regenerating full package...',
  titles: 'Regenerating title ideas...',
  description: 'Regenerating description...',
  hashtags: 'Regenerating hashtags...',
};

export function GeneratedResultsView({
  result,
  brief = null,
  sessionKey = 'draft',
  sheetNumber = null,
  releaseTitle = '',
  releaseType,
  creator = '',
  genre = '',
  selectedTitleIndex = 0,
  recommendedTitleIndex = -1,
  regeneratingTarget = null,
  error = null,
  onRetry,
  onDismissError,
  onCancel,
  onRegenerateAll,
  onRegenerateSection,
  onSelectTitle,
  onEditTitle,
  onEditDescription,
  onAddHashtag,
  onRemoveHashtag,
  onExportPackage,
  onNotifyCopied,
  onCopyError,
}) {
  const [copiedAll, setCopiedAll] = useState(false);
  const [tagDraft, setTagDraft] = useState('');
  const copyAllTimerRef = useRef(null);
  const titleInputRefs = useRef([]);

  useEffect(() => {
    return () => {
      if (copyAllTimerRef.current) {
        window.clearTimeout(copyAllTimerRef.current);
      }
    };
  }, []);

  const isBusy = regeneratingTarget !== null;
  const isMusic = releaseType === 'music';
  const activeSelectedTitle = getSelectedTitle(result, selectedTitleIndex);
  const heroTitleStatus = getTitleLengthStatus(activeSelectedTitle);
  const isSelectedTitleEmpty = heroTitleStatus.isEmpty;
  const isSelectedTitleTooLong = heroTitleStatus.isOverHardLimit;
  const canExportTitle = !isSelectedTitleEmpty && !isSelectedTitleTooLong;
  const fallbackRecommendedIndex = result.titleSuggestions.findIndex(
    (item) =>
      String(item || '').trim().toLowerCase() ===
      String(result.recommendedTitle || '').trim().toLowerCase()
  );
  const recommendedIndex =
    recommendedTitleIndex >= 0 ? recommendedTitleIndex : fallbackRecommendedIndex;
  const matchesRecommended =
    !isSelectedTitleEmpty &&
    selectedTitleIndex === recommendedIndex &&
    recommendedIndex >= 0;

  const descLength = result.description.length;
  const foldCount = Math.min(result.description.trim().length, 140);
  const sheetLabel = sheetNumber ? formatSheetNumber(sheetNumber) : null;

  const exportBlockedReason = isSelectedTitleEmpty
    ? 'Enter an export title or select another option before copying or exporting.'
    : isSelectedTitleTooLong
      ? `Export title exceeds YouTube's ${TITLE_HARD_LIMIT}-character limit (${heroTitleStatus.count}/${TITLE_HARD_LIMIT}). Shorten it before exporting.`
      : '';

  const handleCopyAll = async () => {
    if (!canExportTitle) {
      onCopyError?.(exportBlockedReason);
      return;
    }
    try {
      if (!navigator?.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(
        formatFullResultPackage(result, selectedTitleIndex)
      );
      setCopiedAll(true);
      onNotifyCopied?.('Complete YouTube package');
      if (copyAllTimerRef.current) {
        window.clearTimeout(copyAllTimerRef.current);
      }
      copyAllTimerRef.current = window.setTimeout(() => setCopiedAll(false), 1800);
    } catch {
      setCopiedAll(false);
      onCopyError?.('Clipboard unavailable — copy manually with Ctrl+C.');
    }
  };

  const commitTagDraft = () => {
    if (!tagDraft.trim()) {
      return;
    }
    const outcome = onAddHashtag(tagDraft);
    if (outcome?.added) {
      setTagDraft('');
    }
  };

  const handleTagKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      commitTagDraft();
    } else if (
      event.key === 'Backspace' &&
      tagDraft.length === 0 &&
      result.hashtags.length > 0
    ) {
      onRemoveHashtag(result.hashtags[result.hashtags.length - 1]);
    }
  };

  const focusTitleEditor = (index) => {
    const input = titleInputRefs.current[index];
    if (input) {
      input.focus();
      const len = input.value.length;
      input.setSelectionRange(len, len);
    }
  };

  return (
    <article className="studio-stage-enter rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      {/* Compact Editorial Document Bar */}
      <header className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--border-subtle)] px-5 py-3.5 sm:px-10 sm:py-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <Badge variant={isMusic ? 'music' : 'film'}>
            {isMusic ? (
              <Music2 className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Clapperboard className="h-3 w-3" aria-hidden="true" />
            )}
            {isMusic ? 'Music' : 'Film'}
          </Badge>

          {isBusy ? (
            <div className="flex min-w-0 items-center gap-2" role="status" aria-live="polite">
              <Spinner size="sm" label="Regenerating" />
              <span className="truncate text-[13px] font-medium text-[var(--accent-primary)]">
                {REGEN_LABELS[regeneratingTarget] || 'Regenerating...'}
              </span>
            </div>
          ) : (
            <MonoMeta tone="muted" className="hidden min-w-0 truncate sm:inline">
              {sheetLabel
                ? releaseTitle.trim()
                  ? `${sheetLabel} · ${releaseTitle.trim()}`
                  : sheetLabel
                : releaseTitle.trim()
                  ? `${releaseTitle.trim()} · Release Sheet`
                  : 'Release Sheet'}
            </MonoMeta>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <a
            href="#section-youtube-preview"
            onClick={(event) => {
              event.preventDefault();
              const target = document.getElementById('section-youtube-preview');
              if (!target) {
                return;
              }
              const reduceMotion =
                typeof window !== 'undefined' &&
                window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
              target.scrollIntoView({
                behavior: reduceMotion ? 'auto' : 'smooth',
                block: 'start',
              });
            }}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-[4px] px-2.5 text-[12px] font-medium text-[var(--accent-primary)] transition-colors duration-150 hover:bg-[var(--accent-light)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] sm:min-h-[34px]"
          >
            <span className="hidden sm:inline">View YouTube Preview</span>
            <span className="sm:hidden">YouTube Preview</span>
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          {isBusy && onCancel ? (
            <Button variant="secondary" icon={X} onClick={onCancel} className="h-[44px] px-3 text-[12px] sm:h-[34px]">
              Cancel
            </Button>
          ) : null}
          <Button
            variant="ghost"
            icon={RotateCw}
            disabled={isBusy}
            onClick={onRegenerateAll}
            className="h-[44px] px-2.5 text-[12px] lg:hidden sm:h-[34px]"
          >
            Regenerate All
          </Button>
        </div>
      </header>

      <div className="px-5 py-7 sm:px-10 sm:py-9">
        {error ? (
          <div className="mb-8">
            <ErrorState
              code={error.code}
              title={error.title}
              message={error.message}
              retryable={Boolean(error.retryable)}
              onRetry={onRetry}
              onDismiss={onDismissError}
            />
          </div>
        ) : null}

        <div className="flex flex-col gap-10">
          {/* A. EXPORT TITLE — HERO FEATURE */}
          <section aria-labelledby="section-export-title">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <Eyebrow id="section-export-title" tone="accent">
                  EXPORT TITLE
                </Eyebrow>
                {matchesRecommended ? (
                  <Badge variant="accent">AI Pick</Badge>
                ) : null}
              </div>
              <CopyActionButton
                text={activeSelectedTitle}
                copySubject="Export title"
                disabled={isBusy || isSelectedTitleEmpty}
                onCopied={onNotifyCopied}
                onCopyError={onCopyError}
              />
            </div>

            <div className="rounded-r-[4px] border-l-[3px] border-l-[var(--accent-primary)] bg-[var(--accent-light)]/45 py-4 pl-4 pr-4 sm:py-5 sm:pl-6 sm:pr-5">
              {isSelectedTitleEmpty ? (
                <h2 className="studio-display text-[24px] font-normal italic leading-[1.2] text-[var(--text-muted)] [text-wrap:balance] sm:text-[30px]">
                  Enter or select an export title below
                </h2>
              ) : (
                <h2 className="studio-display text-[28px] font-medium leading-[1.16] tracking-[-0.015em] text-[var(--text-primary)] [overflow-wrap:anywhere] [text-wrap:balance] sm:text-[34px]">
                  {activeSelectedTitle}
                </h2>
              )}

              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                <MonoMeta
                  className={
                    heroTitleStatus.tone === 'error'
                      ? 'font-medium text-[var(--status-error)]'
                      : heroTitleStatus.tone === 'warning'
                        ? 'font-medium text-[var(--status-warning)]'
                        : 'text-[var(--text-muted)]'
                  }
                >
                  {heroTitleStatus.label}
                </MonoMeta>
                {heroTitleStatus.hint ? (
                  <span
                    className={`text-[12px] font-medium ${
                      heroTitleStatus.isOverHardLimit
                        ? 'text-[var(--status-error)]'
                        : 'text-[var(--status-warning)]'
                    }`}
                  >
                    {heroTitleStatus.hint}
                  </span>
                ) : null}
              </div>

              {result.creativeDirectionSummary ? (
                <div className="mt-4 max-w-[66ch] border-t border-[var(--accent-border)] pt-3.5">
                  <MonoMeta tone="muted" className="uppercase tracking-[0.08em]">
                    Creative Direction
                  </MonoMeta>
                  <p className="mt-1 text-[14px] leading-[1.62] text-[var(--text-secondary)] [overflow-wrap:anywhere]">
                    {result.creativeDirectionSummary}
                  </p>
                </div>
              ) : null}
            </div>
          </section>

          {/* B. FIVE TITLE STRATEGIES */}
          <section
            aria-labelledby="section-title-ideas"
            className="border-t border-[var(--border-subtle)] pt-9"
          >
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <SectionHeading id="section-title-ideas">Five title strategies</SectionHeading>
                <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[var(--text-secondary)]">
                  Compare five distinct discovery angles, edit inline, and choose one as your
                  Export Title (search truncates near {TITLE_SOFT_LIMIT} characters; limit{' '}
                  {TITLE_HARD_LIMIT}).
                </p>
              </div>
              <div className="flex shrink-0 items-center">
                <Button
                  variant="secondary"
                  icon={RotateCw}
                  disabled={isBusy}
                  onClick={() => onRegenerateSection('titles')}
                  className="h-[40px] px-3 text-[12.5px] sm:h-[34px]"
                >
                  {regeneratingTarget === 'titles' ? 'Regenerating Titles...' : 'Regenerate Titles'}
                </Button>
              </div>
            </div>

            <div
              role="radiogroup"
              aria-label="YouTube title strategies"
              className={`flex flex-col divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] transition-opacity duration-150 ${
                regeneratingTarget === 'titles' || regeneratingTarget === 'all'
                  ? 'opacity-55'
                  : ''
              }`}
            >
              {result.titleSuggestions.map((title, index) => {
                const isSelected = index === selectedTitleIndex;
                const isAiPick = index === recommendedIndex;
                const detail = Array.isArray(result.titleDetails)
                  ? result.titleDetails[index]
                  : null;
                const strategyLabel =
                  detail?.strategy ||
                  TITLE_STRATEGIES[index] ||
                  `Strategy ${index + 1}`;
                const rationaleText = isAiPick
                  ? result.recommendationReason || detail?.rationale || ''
                  : detail?.rationale || '';
                const rowStatus = getTitleLengthStatus(title);
                const charCount = rowStatus.count;
                const countTone =
                  rowStatus.tone === 'error'
                    ? 'font-medium text-[var(--status-error)]'
                    : rowStatus.tone === 'warning'
                      ? 'font-medium text-[var(--status-warning)]'
                      : 'text-[var(--text-muted)]';
                const meterPercent = Math.min(
                  100,
                  Math.round((charCount / TITLE_HARD_LIMIT) * 100)
                );

                return (
                  <div
                    key={`title-slot-${index}`}
                    className={`flex flex-col gap-2.5 px-3 py-3.5 transition-colors duration-150 sm:px-4 sm:py-4 ${
                      isSelected
                        ? 'border-l-[3px] border-l-[var(--accent-primary)] bg-[var(--accent-light)]/70'
                        : 'hover:bg-[var(--bg-input)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <button
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          aria-label={`Select option ${index + 1} (${strategyLabel}) as export title`}
                          disabled={isBusy}
                          onClick={() => onSelectTitle(index)}
                          className={`inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border px-2.5 text-[12px] font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-[30px] ${
                            isSelected
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                              : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]'
                          }`}
                        >
                          <span
                            className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
                              isSelected
                                ? 'border-white bg-white'
                                : 'border-[var(--border-strong)] bg-transparent'
                            }`}
                            aria-hidden="true"
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isSelected ? 'bg-[var(--accent-primary)]' : 'bg-transparent'
                              }`}
                            />
                          </span>
                          <span>{isSelected ? 'Active for export' : 'Select for export'}</span>
                        </button>

                        <MonoMeta
                          tone={isSelected ? 'accent' : 'muted'}
                          className="shrink-0 font-medium"
                        >
                          0{index + 1}
                        </MonoMeta>

                        <span className="inline-flex items-center rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                          {strategyLabel}
                        </span>

                        {isAiPick ? <Badge variant="accent">AI Pick</Badge> : null}
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <IconButton
                          icon={Pencil}
                          label={`Edit title ${index + 1}`}
                          disabled={isBusy}
                          onClick={() => focusTitleEditor(index)}
                          className="h-[44px] w-[44px] sm:h-[30px] sm:w-[30px]"
                        />
                        <CopyActionButton
                          text={title}
                          copySubject={`Title ${index + 1}`}
                          onCopied={onNotifyCopied}
                          onCopyError={onCopyError}
                        />
                      </div>
                    </div>

                    <div className="pl-0 sm:pl-1">
                      <AutoWrapTitleInput
                        inputRef={(el) => {
                          titleInputRefs.current[index] = el;
                        }}
                        index={index}
                        value={title}
                        disabled={isBusy}
                        onChange={(nextValue) => onEditTitle(index, nextValue)}
                      />

                      {rationaleText ? (
                        <p className="mt-1 px-2 text-[13.5px] leading-[1.6] text-[var(--text-secondary)] [overflow-wrap:anywhere] sm:text-[14px]">
                          {rationaleText}
                        </p>
                      ) : null}

                      <div className="mt-2 flex flex-wrap items-center gap-3 px-2">
                        <div className="relative h-1 w-24 overflow-hidden rounded-full bg-[var(--border-subtle)]">
                          <div
                            className={`h-full transition-all duration-150 ${
                              rowStatus.isOverHardLimit
                                ? 'bg-[var(--status-error)]'
                                : rowStatus.isOverSoftLimit
                                  ? 'bg-[var(--status-warning)]'
                                  : 'bg-[var(--accent-primary)]'
                            }`}
                            style={{ width: `${meterPercent}%` }}
                          />
                          <span
                            aria-hidden="true"
                            title="70-character YouTube search guideline"
                            className="absolute top-0 bottom-0 w-px bg-[var(--text-primary)]/45"
                            style={{ left: '70%' }}
                          />
                        </div>
                        <MonoMeta className={countTone}>{rowStatus.label}</MonoMeta>
                        {rowStatus.hint ? (
                          <span
                            className={`text-[12px] font-medium ${
                              rowStatus.isOverHardLimit
                                ? 'text-[var(--status-error)]'
                                : 'text-[var(--status-warning)]'
                            }`}
                          >
                            {rowStatus.hint}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {exportBlockedReason ? (
              <div
                role="status"
                className="mt-3 flex items-center gap-2 rounded-[4px] border border-[var(--status-warning-border)] bg-[var(--status-warning-tint)] px-3.5 py-2.5"
              >
                <AlertTriangle
                  className="h-4 w-4 shrink-0 text-[var(--status-warning)]"
                  aria-hidden="true"
                />
                <span className="text-[13px] font-medium text-[var(--text-primary)]">
                  {exportBlockedReason}
                </span>
              </div>
            ) : null}
          </section>

          {/* C. YOUTUBE DESCRIPTION */}
          <section
            aria-labelledby="section-youtube-description"
            className="border-t border-[var(--border-subtle)] pt-9"
          >
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <SectionHeading id="section-youtube-description">
                  YouTube description
                </SectionHeading>
                <MonoMeta tone="muted">
                  {descLength} / 5,000 characters · Hook {foldCount}/140
                </MonoMeta>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  variant="ghost"
                  icon={RotateCw}
                  disabled={isBusy}
                  onClick={() => onRegenerateSection('description')}
                >
                  {regeneratingTarget === 'description'
                    ? 'Regenerating Description...'
                    : 'Regenerate Description'}
                </Button>
                <CopyActionButton
                  text={result.description}
                  copySubject="Description"
                  onCopied={onNotifyCopied}
                  onCopyError={onCopyError}
                />
              </div>
            </div>

            <AutoSizeDescriptionTextarea
              disabled={isBusy}
              value={result.description}
              isRefreshing={
                regeneratingTarget === 'description' || regeneratingTarget === 'all'
              }
              onChange={(event) => onEditDescription(event.target.value)}
            />
          </section>

          {/* D. HASHTAGS */}
          <section
            aria-labelledby="section-hashtags"
            className="border-t border-[var(--border-subtle)] pt-9"
          >
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-baseline gap-3">
                <SectionHeading id="section-hashtags">Hashtags</SectionHeading>
                <MonoMeta tone="muted">
                  {result.hashtags.length} / {MAX_USER_HASHTAGS} tags
                </MonoMeta>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  variant="ghost"
                  icon={RotateCw}
                  disabled={isBusy}
                  onClick={() => onRegenerateSection('hashtags')}
                >
                  {regeneratingTarget === 'hashtags'
                    ? 'Regenerating Hashtags...'
                    : 'Regenerate Hashtags'}
                </Button>
                <CopyActionButton
                  text={result.hashtags.join(' ')}
                  label="Copy hashtags"
                  copySubject="Hashtags"
                  disabled={result.hashtags.length === 0}
                  onCopied={onNotifyCopied}
                  onCopyError={onCopyError}
                />
              </div>
            </div>

            <div
              className={`flex flex-col gap-4 transition-opacity duration-150 ${
                regeneratingTarget === 'hashtags' || regeneratingTarget === 'all'
                  ? 'opacity-55'
                  : ''
              }`}
            >
              {result.hashtags.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {result.hashtags.map((tag) => {
                    const cleanLabel = tag.startsWith('#') ? tag.slice(1) : tag;
                    return (
                      <span
                        key={tag}
                        className="studio-chip-enter inline-flex max-w-full items-center gap-1 rounded-[3px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] py-1 pl-2.5 pr-1.5 text-[13px] font-medium text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-primary)]/45"
                      >
                        <Hash className="h-3 w-3 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
                        <span className="truncate">{cleanLabel}</span>
                        <button
                          type="button"
                          aria-label={`Remove ${tag}`}
                          disabled={isBusy}
                          onClick={() => onRemoveHashtag(tag)}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] disabled:opacity-45 sm:h-6 sm:w-6"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              ) : (
                <BodyText className="text-[14px]">
                  All hashtags removed. Add a tag below or regenerate from your brief.
                </BodyText>
              )}

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  type="text"
                  aria-label="Add hashtag"
                  disabled={isBusy || result.hashtags.length >= MAX_USER_HASHTAGS}
                  value={tagDraft}
                  maxLength={40}
                  onChange={(event) => setTagDraft(event.target.value)}
                  onKeyDown={handleTagKeyDown}
                  placeholder={
                    result.hashtags.length >= MAX_USER_HASHTAGS
                      ? 'Maximum 15 hashtags reached'
                      : 'Add hashtag (press Enter or comma)...'
                  }
                  className="h-[42px] w-full rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-input)] px-3.5 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors duration-150 hover:border-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:shadow-[var(--focus-ring-shadow)] focus:outline-none disabled:bg-[var(--bg-secondary)] disabled:text-[var(--text-disabled)] sm:h-[38px] sm:w-auto sm:flex-1"
                />
                <Button
                  variant="secondary"
                  icon={Plus}
                  disabled={
                    isBusy ||
                    !tagDraft.trim() ||
                    result.hashtags.length >= MAX_USER_HASHTAGS
                  }
                  onClick={commitTagDraft}
                  className="h-[42px] sm:h-[38px]"
                >
                  Add Tag
                </Button>
              </div>
            </div>
          </section>

          {/* E. YOUTUBE RELEASE PREVIEW */}
          <YouTubePreview
            brief={brief}
            sessionKey={sessionKey}
            selectedTitle={result.titleSuggestions[selectedTitleIndex] ?? ''}
            recommendedTitle={result.recommendedTitle}
            description={result.description}
            hashtags={result.hashtags}
            releaseType={releaseType}
            creator={creator}
            genre={genre}
            isBusy={isBusy}
            onEditSelectedTitle={(nextVal) => onEditTitle(selectedTitleIndex, nextVal)}
          />
        </div>
      </div>

      {/* F. EXPORT BAR */}
      <footer
        aria-labelledby="section-export-actions"
        className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55 px-5 py-5 sm:px-10"
      >
        <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <Eyebrow id="section-export-actions" tone="muted">
              Package &amp; Export
            </Eyebrow>
            <p className="mt-1 truncate text-[13px] text-[var(--text-secondary)]">
              {exportBlockedReason
                ? exportBlockedReason
                : `Export Title: ${activeSelectedTitle}`}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <CopyActionButton
              variant="secondary"
              text={activeSelectedTitle}
              label={
                <>
                  <span className="sm:hidden">Copy title</span>
                  <span className="hidden sm:inline">Copy export title</span>
                </>
              }
              copySubject="Export title"
              disabled={isBusy || isSelectedTitleEmpty}
              className="h-[44px] whitespace-nowrap px-2.5 text-[13px] sm:h-[36px] sm:px-3.5"
              onCopied={onNotifyCopied}
              onCopyError={onCopyError}
            />
            <Button
              variant="primary"
              icon={copiedAll ? Check : Copy}
              disabled={isBusy || !canExportTitle}
              onClick={handleCopyAll}
              className="h-[44px] whitespace-nowrap px-3 text-[13px] sm:h-[36px] sm:px-4"
            >
              {copiedAll ? (
                'Copied All'
              ) : (
                <>
                  <span className="sm:hidden">Copy all</span>
                  <span className="hidden sm:inline">Copy all content</span>
                </>
              )}
            </Button>
            <Button
              variant="secondary"
              icon={Download}
              disabled={isBusy || !canExportTitle}
              onClick={() => onExportPackage?.('md')}
              className="h-[44px] whitespace-nowrap px-2.5 text-[13px] sm:h-[36px] sm:px-3.5"
            >
              <span className="sm:hidden">Export .md</span>
              <span className="hidden sm:inline">Export Markdown</span>
            </Button>
            <Button
              variant="ghost"
              icon={Download}
              disabled={isBusy || !canExportTitle}
              onClick={() => onExportPackage?.('txt')}
              className="h-[44px] whitespace-nowrap border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[13px] sm:h-[36px] sm:border-transparent sm:bg-transparent sm:px-3"
            >
              <span className="sm:hidden">Export .txt</span>
              <span className="hidden sm:inline">Export text</span>
            </Button>
          </div>
        </div>
      </footer>
    </article>
  );
}
