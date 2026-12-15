import { useEffect, useRef, useState } from 'react';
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
  Sparkles,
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
import { BodyText, MonoMeta, SectionHeading } from './ui/Typography.jsx';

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
        variant === 'ghost' ? 'h-[36px] px-2.5 text-[12px] sm:h-[32px]' : ''
      } ${copied ? 'text-[var(--status-success)]' : ''} ${className}`}
    >
      {copied ? 'Copied' : label}
    </Button>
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
  const differsFromRecommendation =
    !isSelectedTitleEmpty &&
    activeSelectedTitle.toLowerCase() !==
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
      input.setSelectionRange(input.value.length, input.value.length);
    }
  };

  return (
    <article className="overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-sheet)]">
      {/* Compact Workspace Masthead */}
      <header className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-4 py-3.5 sm:px-8 sm:py-4">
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
            <span className="min-w-0 truncate text-[13px] font-medium text-[var(--text-secondary)]">
              {releaseTitle.trim() ? releaseTitle.trim() : 'Release Package'}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {isBusy && onCancel ? (
            <Button variant="secondary" icon={X} onClick={onCancel} className="h-[36px] px-3 text-[13px]">
              Cancel
            </Button>
          ) : null}
          <Button
            variant="secondary"
            icon={RotateCw}
            disabled={isBusy}
            onClick={onRegenerateAll}
            className="h-[36px] px-3 text-[13px]"
          >
            <span className="sm:hidden">{regeneratingTarget === 'all' ? '...' : 'Regenerate'}</span>
            <span className="hidden sm:inline">
              {regeneratingTarget === 'all' ? 'Regenerating...' : 'Regenerate All'}
            </span>
          </Button>
        </div>
      </header>

      <div className="px-5 py-6 sm:px-8 sm:py-7">
        {error ? (
          <div className="mb-7">
            <ErrorState
              title={error.title}
              message={error.message}
              retryable={Boolean(error.retryable)}
              onRetry={onRetry}
              onDismiss={onDismissError}
            />
          </div>
        ) : null}

        <div className="flex flex-col gap-9">
          {/* SECTION 1 — TITLE IDEAS */}
          <section aria-labelledby="section-title-ideas">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <SectionHeading id="section-title-ideas">Title ideas</SectionHeading>
                <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
                  Five directions for your YouTube release.
                </p>
              </div>
              <Button
                variant="ghost"
                icon={RotateCw}
                disabled={isBusy}
                onClick={() => onRegenerateSection('titles')}
                className="h-[36px] px-2.5 text-[12px] sm:h-[32px]"
              >
                {regeneratingTarget === 'titles' ? 'Regenerating...' : 'Regenerate'}
              </Button>
            </div>

            <div
              role="radiogroup"
              aria-label="YouTube title ideas"
              className={`flex flex-col gap-2 transition-opacity duration-150 ${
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
                    className={`flex flex-col gap-1.5 rounded-[10px] border px-3 py-2 transition-colors duration-150 sm:flex-row sm:items-center sm:gap-2.5 sm:px-3.5 sm:py-2 ${
                      isSelected
                        ? 'border-[var(--accent-primary)] border-l-[3px] bg-[var(--accent-light)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-input)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)]'
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                      <button
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        aria-label={`Select title option ${index + 1} as preferred`}
                        disabled={isBusy}
                        onClick={() => onSelectTitle(index)}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full sm:h-7 sm:w-7"
                      >
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border transition-colors duration-150 ${
                            isSelected
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]'
                              : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]'
                          }`}
                        >
                          {isSelected ? (
                            <span className="h-2 w-2 rounded-full bg-white" aria-hidden="true" />
                          ) : null}
                        </span>
                      </button>

                      <MonoMeta
                        tone={isSelected ? 'accent' : 'muted'}
                        className="hidden shrink-0 font-semibold sm:inline"
                      >
                        0{index + 1}
                      </MonoMeta>

                      <input
                        ref={(el) => {
                          titleInputRefs.current[index] = el;
                        }}
                        type="text"
                        aria-label={`Edit title option ${index + 1}`}
                        maxLength={120}
                        disabled={isBusy}
                        value={title}
                        onChange={(event) => onEditTitle(index, event.target.value)}
                        className="min-w-0 flex-1 rounded-[6px] border border-transparent bg-transparent px-2 py-1 text-[14px] font-medium leading-[22px] text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:shadow-[var(--focus-ring-shadow)] focus:outline-none sm:py-1.5 sm:text-[15px]"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 pl-10 sm:justify-end sm:pl-0">
                      <div className="flex items-center gap-2 sm:hidden">
                        <MonoMeta
                          tone={isSelected ? 'accent' : 'muted'}
                          className="font-semibold"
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
                        className={`hidden shrink-0 xl:inline ${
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
                          label={`Focus editor for title ${index + 1}`}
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
              <p
                role="status"
                className="mt-2.5 text-[12px] font-medium leading-4 text-[var(--status-warning)]"
              >
                Your preferred title is empty. Enter title text or select another option to
                enable title copy and export actions.
              </p>
            ) : null}
          </section>

          {/* SECTION 2 — RECOMMENDED TITLE */}
          <section
            aria-labelledby="section-recommended-title"
            className="border-t border-[var(--border-subtle)] pt-8"
          >
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <SectionHeading id="section-recommended-title">
                  Recommended title
                </SectionHeading>
                <Badge variant="accent">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  AI Pick
                </Badge>
              </div>
              <CopyActionButton
                text={result.recommendedTitle}
                copySubject="Recommended title"
                onCopied={onNotifyCopied}
                onCopyError={onCopyError}
              />
            </div>

            <div className="rounded-[10px] border border-[var(--accent-border)] border-l-[3px] border-l-[var(--accent-primary)] bg-[var(--accent-light)] p-5 sm:p-6">
              <p className="studio-display text-[24px] leading-[1.24] tracking-[-0.015em] text-[var(--text-primary)] [overflow-wrap:anywhere] sm:text-[28px]">
                {result.recommendedTitle}
              </p>
              <BodyText className="mt-2.5 max-w-[66ch] text-[14px] leading-[22px] text-[var(--text-secondary)] [overflow-wrap:anywhere]">
                {result.recommendationReason}
              </BodyText>

              {result.creativeDirectionSummary ? (
                <div className="mt-4 border-t border-[var(--accent-border)] pt-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-primary)]">
                    Creative direction
                  </p>
                  <p className="mt-1 max-w-[66ch] text-[13px] leading-[20px] text-[var(--text-secondary)] [overflow-wrap:anywhere]">
                    {result.creativeDirectionSummary}
                  </p>
                </div>
              ) : null}

              {isSelectedTitleEmpty ? (
                <div
                  role="status"
                  className="mt-4 flex items-center gap-2 rounded-[8px] border border-[var(--status-warning-border)] bg-[var(--status-warning-tint)] px-3.5 py-2.5"
                >
                  <AlertTriangle
                    className="h-4 w-4 shrink-0 text-[var(--status-warning)]"
                    aria-hidden="true"
                  />
                  <span className="text-[12px] font-medium text-[var(--text-primary)]">
                    Selected title is empty — enter text or select another option above.
                  </span>
                </div>
              ) : differsFromRecommendation ? (
                <div className="mt-4 flex flex-wrap items-baseline gap-2 rounded-[8px] border border-[var(--accent-border)] bg-[var(--bg-surface)] px-3.5 py-2.5">
                  <span className="text-[12px] font-semibold text-[var(--accent-primary)]">
                    Active export title:
                  </span>
                  <span className="text-[13px] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                    {activeSelectedTitle}
                  </span>
                </div>
              ) : null}
            </div>
          </section>

          {/* SECTION 3 — YOUTUBE DESCRIPTION */}
          <section
            aria-labelledby="section-youtube-description"
            className="border-t border-[var(--border-subtle)] pt-8"
          >
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <SectionHeading id="section-youtube-description">
                  YouTube description
                </SectionHeading>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <MonoMeta>{result.description.length} chars</MonoMeta>
                <Button
                  variant="ghost"
                  icon={RotateCw}
                  disabled={isBusy}
                  onClick={() => onRegenerateSection('description')}
                  className="h-[36px] px-2.5 text-[12px] sm:h-[32px]"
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
              rows={7}
              disabled={isBusy}
              value={result.description}
              onChange={(event) => onEditDescription(event.target.value)}
              className={`w-full min-h-[176px] resize-y rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-input)] p-4 text-[15px] leading-[1.68] text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:shadow-[var(--focus-ring-shadow)] focus:outline-none disabled:bg-[var(--bg-secondary)] disabled:text-[var(--text-disabled)] ${
                regeneratingTarget === 'description' || regeneratingTarget === 'all'
                  ? 'opacity-55'
                  : ''
              }`}
            />
          </section>

          {/* SECTION 4 — HASHTAGS */}
          <section
            aria-labelledby="section-hashtags"
            className="border-t border-[var(--border-subtle)] pt-8"
          >
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <SectionHeading id="section-hashtags">Hashtags</SectionHeading>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <MonoMeta>{result.hashtags.length} tags</MonoMeta>
                <Button
                  variant="ghost"
                  icon={RotateCw}
                  disabled={isBusy}
                  onClick={() => onRegenerateSection('hashtags')}
                  className="h-[36px] px-2.5 text-[12px] sm:h-[32px]"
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
              className={`flex flex-col gap-3.5 transition-opacity duration-150 ${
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
                        className="inline-flex max-w-full items-center gap-1 rounded-full border border-[var(--accent-border)] bg-[var(--accent-light)] py-1 pl-2.5 pr-1.5 text-[13px] font-medium text-[var(--accent-primary)]"
                      >
                        <Hash className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
                        <span className="truncate">{cleanLabel}</span>
                        <button
                          type="button"
                          aria-label={`Remove ${tag}`}
                          disabled={isBusy}
                          onClick={() => onRemoveHashtag(tag)}
                          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[var(--accent-primary)] transition-colors duration-150 hover:bg-[var(--bg-surface)] disabled:opacity-45"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              ) : (
                <BodyText className="text-[13px]">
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
                  className="h-[44px] flex-1 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-input)] px-3.5 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors duration-150 hover:border-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:shadow-[var(--focus-ring-shadow)] focus:outline-none disabled:bg-[var(--bg-secondary)] disabled:text-[var(--text-disabled)] sm:h-[40px]"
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
                  className="h-[44px] sm:h-[40px]"
                >
                  Add Tag
                </Button>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* SECTION 5 — EXPORT AND ACTIONS */}
      <footer
        aria-labelledby="section-export-actions"
        className="border-t border-[var(--border-subtle)] bg-[var(--bg-input)] px-5 py-5 sm:px-8"
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="section-export-actions"
                className="text-[14px] font-semibold text-[var(--text-primary)]"
              >
                Export &amp; actions
              </h2>
              <p className="mt-0.5 text-[12px] text-[var(--text-secondary)]">
                {isSelectedTitleEmpty
                  ? 'Select or fill a non-empty preferred title above to copy or export the full release.'
                  : `Selected title: "${activeSelectedTitle}"`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <CopyActionButton
              variant="secondary"
              text={activeSelectedTitle}
              label="Copy title"
              copySubject="Selected title"
              disabled={isBusy || isSelectedTitleEmpty}
              onCopied={onNotifyCopied}
              onCopyError={onCopyError}
            />
            <CopyActionButton
              variant="secondary"
              text={result.description}
              label="Copy description"
              copySubject="Description"
              disabled={isBusy || !result.description.trim()}
              onCopied={onNotifyCopied}
              onCopyError={onCopyError}
            />
            <CopyActionButton
              variant="secondary"
              text={result.hashtags.join(' ')}
              label="Copy hashtags"
              copySubject="Hashtags"
              disabled={isBusy || result.hashtags.length === 0}
              onCopied={onNotifyCopied}
              onCopyError={onCopyError}
            />
            <Button
              variant="primary"
              icon={copiedAll ? Check : Copy}
              disabled={isBusy || isSelectedTitleEmpty}
              onClick={handleCopyAll}
              className="h-[42px] px-4 text-[13px] sm:h-[38px]"
            >
              {copiedAll ? 'Copied All' : 'Copy all'}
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
              variant="secondary"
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
