import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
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
  formatFullResultPackage,
  getSelectedTitle,
  MAX_USER_HASHTAGS,
} from '../utils/resultWorkspace.js';
import { ErrorState } from './ErrorState.jsx';
import { Badge } from './ui/Badge.jsx';
import { Button } from './ui/Button.jsx';
import { IconButton } from './ui/IconButton.jsx';
import { Spinner } from './ui/Spinner.jsx';
import { BodyText, Eyebrow, MonoMeta, SectionHeading } from './ui/Typography.jsx';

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
        variant === 'ghost' ? 'h-[36px] px-2.5 text-[12px] sm:h-[30px]' : ''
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
      className="min-w-0 w-full resize-none overflow-hidden rounded-[4px] border border-transparent bg-transparent px-2 py-1 text-[15px] font-medium leading-[1.45] text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:shadow-[var(--focus-ring-shadow)] focus:outline-none disabled:text-[var(--text-disabled)]"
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
  releaseTitle = '',
  releaseType,
  selectedTitleIndex = 0,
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
  const isSelectedTitleEmpty = activeSelectedTitle.length === 0;
  const matchesRecommended =
    !isSelectedTitleEmpty &&
    activeSelectedTitle.toLowerCase() ===
      result.recommendedTitle.trim().toLowerCase();

  const handleCopyAll = async () => {
    if (isSelectedTitleEmpty) {
      onCopyError?.('Enter a preferred title or select another option before copying all.');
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
      <header className="flex items-center justify-between gap-2.5 border-b border-[var(--border-subtle)] px-5 py-3.5 sm:px-10 sm:py-4">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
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
            <MonoMeta tone="muted" className="min-w-0 truncate">
              {releaseTitle.trim() ? `${releaseTitle.trim()} · Release Sheet` : 'Release Sheet'}
            </MonoMeta>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {isBusy && onCancel ? (
            <Button variant="secondary" icon={X} onClick={onCancel} className="h-[34px] px-2.5 text-[12px]">
              Cancel
            </Button>
          ) : null}
          <Button
            variant="ghost"
            icon={RotateCw}
            disabled={isBusy}
            onClick={onRegenerateAll}
            className="h-[34px] px-2 text-[12px] lg:hidden"
          >
            <span className="sm:hidden">Regenerate</span>
            <span className="hidden sm:inline">Regenerate All</span>
          </Button>
        </div>
      </header>

      <div className="px-5 py-7 sm:px-10 sm:py-9">
        {error ? (
          <div className="mb-8">
            <ErrorState
              title={error.title}
              message={error.message}
              retryable={Boolean(error.retryable)}
              onRetry={onRetry}
              onDismiss={onDismissError}
            />
          </div>
        ) : null}

        <div className="flex flex-col gap-10">
          {/* A. RECOMMENDED TITLE — HERO FEATURE */}
          <section aria-labelledby="section-recommended-title">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <Eyebrow id="section-recommended-title" tone="accent">
                  RECOMMENDED TITLE
                </Eyebrow>
                {matchesRecommended ? (
                  <Badge variant="accent">Selected</Badge>
                ) : null}
              </div>
              <CopyActionButton
                text={result.recommendedTitle}
                copySubject="Recommended title"
                onCopied={onNotifyCopied}
                onCopyError={onCopyError}
              />
            </div>

            <div className="border-l-[3px] border-l-[var(--accent-primary)] pl-4 sm:pl-6">
              <h2 className="studio-display text-[26px] font-normal leading-[1.2] tracking-[-0.015em] text-[var(--text-primary)] [overflow-wrap:anywhere] sm:text-[31px]">
                {result.recommendedTitle}
              </h2>

              <BodyText className="mt-3 max-w-[66ch] text-[15px] leading-[1.65] text-[var(--text-secondary)] [overflow-wrap:anywhere]">
                {result.recommendationReason}
              </BodyText>

              {result.creativeDirectionSummary ? (
                <div className="mt-4 max-w-[66ch] border-t border-[var(--border-subtle)] pt-3.5">
                  <MonoMeta tone="muted" className="uppercase tracking-[0.06em]">
                    Creative Direction
                  </MonoMeta>
                  <p className="mt-1 text-[14px] leading-[1.6] text-[var(--text-secondary)] [overflow-wrap:anywhere]">
                    {result.creativeDirectionSummary}
                  </p>
                </div>
              ) : null}

              {!matchesRecommended && !isSelectedTitleEmpty ? (
                <div className="mt-4 inline-flex flex-wrap items-baseline gap-2 rounded-[4px] border border-[var(--accent-border)] bg-[var(--accent-light)] px-3 py-2">
                  <MonoMeta tone="accent" className="font-medium uppercase tracking-[0.05em]">
                    Selected Title:
                  </MonoMeta>
                  <span className="text-[13px] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                    {activeSelectedTitle}
                  </span>
                </div>
              ) : null}
            </div>
          </section>

          {/* B. FIVE TITLE IDEAS */}
          <section
            aria-labelledby="section-title-ideas"
            className="border-t border-[var(--border-subtle)] pt-9"
          >
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <SectionHeading id="section-title-ideas">Five title ideas</SectionHeading>
                <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                  Select a preferred title for export or edit any suggestion directly.
                </p>
              </div>
              <Button
                variant="ghost"
                icon={RotateCw}
                disabled={isBusy}
                onClick={() => onRegenerateSection('titles')}
              >
                {regeneratingTarget === 'titles' ? 'Regenerating...' : 'Regenerate'}
              </Button>
            </div>

            <div
              role="radiogroup"
              aria-label="YouTube title suggestions"
              className={`flex flex-col divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] transition-opacity duration-150 ${
                regeneratingTarget === 'titles' || regeneratingTarget === 'all'
                  ? 'opacity-55'
                  : ''
              }`}
            >
              {result.titleSuggestions.map((title, index) => {
                const isSelected = index === selectedTitleIndex;
                const charCount = title.length;

                return (
                  <div
                    key={`title-slot-${index}`}
                    className={`flex flex-col gap-1.5 px-2.5 py-3 transition-colors duration-150 sm:flex-row sm:items-start sm:gap-3 sm:px-3.5 ${
                      isSelected
                        ? 'border-l-[3px] border-l-[var(--accent-primary)] bg-[var(--accent-light)]'
                        : 'hover:bg-[var(--bg-input)]'
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2.5">
                      <button
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        aria-label={`Select title option ${index + 1} as preferred`}
                        disabled={isBusy}
                        onClick={() => onSelectTitle(index)}
                        className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full sm:h-7 sm:w-7"
                      >
                        <span
                          className={`flex h-[18px] w-[18px] items-center justify-center rounded-full border transition-colors duration-150 ${
                            isSelected
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]'
                              : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]'
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full bg-white transition-transform duration-150 ${
                              isSelected ? 'scale-100' : 'scale-0'
                            }`}
                            aria-hidden="true"
                          />
                        </span>
                      </button>

                      <MonoMeta
                        tone={isSelected ? 'accent' : 'muted'}
                        className="mt-2 hidden shrink-0 font-medium sm:inline"
                      >
                        0{index + 1}
                      </MonoMeta>

                      <AutoWrapTitleInput
                        inputRef={(el) => {
                          titleInputRefs.current[index] = el;
                        }}
                        index={index}
                        value={title}
                        disabled={isBusy}
                        onChange={(nextValue) => onEditTitle(index, nextValue)}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 pl-10 sm:mt-0.5 sm:shrink-0 sm:justify-end sm:pl-0">
                      <div className="flex items-center gap-2 sm:hidden">
                        <MonoMeta
                          tone={isSelected ? 'accent' : 'muted'}
                          className="font-medium"
                        >
                          0{index + 1}
                        </MonoMeta>
                        <MonoMeta
                          className={
                            charCount > 100
                              ? 'font-medium text-[var(--status-warning)]'
                              : 'text-[var(--text-muted)]'
                          }
                        >
                          {charCount}/100
                        </MonoMeta>
                      </div>

                      <MonoMeta
                        className={`hidden shrink-0 md:inline ${
                          charCount > 100
                            ? 'font-medium text-[var(--status-warning)]'
                            : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {charCount}/100
                      </MonoMeta>

                      <div className="flex shrink-0 items-center gap-0.5">
                        <IconButton
                          icon={Pencil}
                          label={`Edit title ${index + 1}`}
                          disabled={isBusy}
                          onClick={() => focusTitleEditor(index)}
                          className="h-[34px] w-[34px] sm:h-[30px] sm:w-[30px]"
                        />
                        <CopyActionButton
                          text={title}
                          copySubject={`Title ${index + 1}`}
                          onCopied={onNotifyCopied}
                          onCopyError={onCopyError}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {isSelectedTitleEmpty ? (
              <div
                role="status"
                className="mt-3 flex items-center gap-2 rounded-[4px] border border-[var(--status-warning-border)] bg-[var(--status-warning-tint)] px-3.5 py-2.5"
              >
                <AlertTriangle
                  className="h-4 w-4 shrink-0 text-[var(--status-warning)]"
                  aria-hidden="true"
                />
                <span className="text-[13px] font-medium text-[var(--text-primary)]">
                  Your preferred title is empty. Add text or select another option before copying
                  all or exporting.
                </span>
              </div>
            ) : null}
          </section>

          {/* C. YOUTUBE DESCRIPTION */}
          <section
            aria-labelledby="section-youtube-description"
            className="border-t border-[var(--border-subtle)] pt-9"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-baseline gap-3">
                <SectionHeading id="section-youtube-description">
                  YouTube description
                </SectionHeading>
                <MonoMeta tone="muted">{result.description.length} chars</MonoMeta>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  icon={RotateCw}
                  disabled={isBusy}
                  onClick={() => onRegenerateSection('description')}
                >
                  {regeneratingTarget === 'description' ? 'Regenerating...' : 'Regenerate'}
                </Button>
                <CopyActionButton
                  text={result.description}
                  copySubject="Description"
                  onCopied={onNotifyCopied}
                  onCopyError={onCopyError}
                />
              </div>
            </div>

            <textarea
              aria-label="YouTube description"
              rows={8}
              disabled={isBusy}
              value={result.description}
              onChange={(event) => onEditDescription(event.target.value)}
              className={`w-full min-h-[190px] resize-y rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-input)] p-4 text-[15px] leading-[1.7] text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--border-strong)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:shadow-[var(--focus-ring-shadow)] focus:outline-none disabled:bg-[var(--bg-secondary)] disabled:text-[var(--text-disabled)] sm:p-5 sm:text-[16px] ${
                regeneratingTarget === 'description' || regeneratingTarget === 'all'
                  ? 'opacity-55'
                  : ''
              }`}
            />
          </section>

          {/* D. HASHTAGS */}
          <section
            aria-labelledby="section-hashtags"
            className="border-t border-[var(--border-subtle)] pt-9"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-baseline gap-3">
                <SectionHeading id="section-hashtags">Hashtags</SectionHeading>
                <MonoMeta tone="muted">{result.hashtags.length} tags</MonoMeta>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  icon={RotateCw}
                  disabled={isBusy}
                  onClick={() => onRegenerateSection('hashtags')}
                >
                  {regeneratingTarget === 'hashtags' ? 'Regenerating...' : 'Regenerate'}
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
                        className="studio-chip-enter inline-flex max-w-full items-center gap-1 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] py-1 pl-2.5 pr-1.5 text-[13px] font-medium text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--text-secondary)]"
                      >
                        <Hash className="h-3 w-3 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
                        <span className="truncate">{cleanLabel}</span>
                        <button
                          type="button"
                          aria-label={`Remove ${tag}`}
                          disabled={isBusy}
                          onClick={() => onRemoveHashtag(tag)}
                          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[3px] text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] disabled:opacity-45"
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
                  className="h-[42px] flex-1 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-input)] px-3.5 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors duration-150 hover:border-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:shadow-[var(--focus-ring-shadow)] focus:outline-none disabled:bg-[var(--bg-secondary)] disabled:text-[var(--text-disabled)] sm:h-[38px]"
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
        </div>
      </div>

      {/* E. EXPORT BAR */}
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
              {isSelectedTitleEmpty
                ? 'Select or enter a preferred title to copy or export.'
                : `Active title: ${activeSelectedTitle}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <CopyActionButton
              variant="secondary"
              text={activeSelectedTitle}
              label="Copy selected title"
              copySubject="Selected title"
              disabled={isBusy || isSelectedTitleEmpty}
              onCopied={onNotifyCopied}
              onCopyError={onCopyError}
            />
            <Button
              variant="primary"
              icon={copiedAll ? Check : Copy}
              disabled={isBusy || isSelectedTitleEmpty}
              onClick={handleCopyAll}
              className="h-[40px] px-4 text-[13px] sm:h-[36px]"
            >
              {copiedAll ? 'Copied All' : 'Copy all content'}
            </Button>
            <Button
              variant="secondary"
              icon={Download}
              disabled={isBusy || isSelectedTitleEmpty}
              onClick={() => onExportPackage?.('md')}
            >
              Export Markdown
            </Button>
            <Button
              variant="ghost"
              icon={Download}
              disabled={isBusy || isSelectedTitleEmpty}
              onClick={() => onExportPackage?.('txt')}
            >
              Export text
            </Button>
          </div>
        </div>
      </footer>
    </article>
  );
}
