import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Check, Copy, Download, Plus, RotateCw, Sparkles, X } from 'lucide-react';
import {
  formatFullResultPackage,
  getSelectedTitle,
  MAX_USER_HASHTAGS,
} from '../utils/resultWorkspace.js';
import { ErrorState } from './ErrorState.jsx';
import { Badge } from './ui/Badge.jsx';
import { Button } from './ui/Button.jsx';
import { Card } from './ui/Card.jsx';
import { Spinner } from './ui/Spinner.jsx';
import { BodyText, MonoMeta, SectionHeading } from './ui/Typography.jsx';

function CopyActionButton({
  text,
  label = 'Copy',
  copySubject = 'Content',
  disabled = false,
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
      variant="ghost"
      icon={copied ? Check : Copy}
      disabled={disabled || !text}
      onClick={handleCopy}
      className={`h-[38px] px-2.5 text-[12px] sm:h-[30px] ${
        copied ? 'text-[var(--status-success)]' : ''
      }`}
    >
      {copied ? 'Copied' : label}
    </Button>
  );
}

const REGEN_LABELS = {
  all: 'Regenerating full package...',
  titles: 'Regenerating title options...',
  description: 'Regenerating description...',
  hashtags: 'Regenerating hashtags...',
};

export function GeneratedResultsView({
  result,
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

  useEffect(() => {
    return () => {
      if (copyAllTimerRef.current) {
        window.clearTimeout(copyAllTimerRef.current);
      }
    };
  }, []);

  const isBusy = regeneratingTarget !== null;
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

  return (
    <Card className="sm:p-8">
      {/* Editorial Masthead */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant={releaseType === 'music' ? 'music' : 'film'}>
            {releaseType === 'music' ? 'Music' : 'Film'}
          </Badge>
          {isBusy ? (
            <div className="flex items-center gap-2" role="status" aria-live="polite">
              <Spinner size="sm" label="Regenerating" />
              <span className="text-[13px] font-medium text-[var(--accent-primary)]">
                {REGEN_LABELS[regeneratingTarget] || 'Regenerating...'}
              </span>
            </div>
          ) : (
            <span className="text-[13px] font-medium text-[var(--text-secondary)]">
              Live Gemini Output
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isBusy && onCancel ? (
            <Button variant="secondary" icon={X} onClick={onCancel}>
              Cancel
            </Button>
          ) : null}
          <Button
            variant="secondary"
            icon={RotateCw}
            disabled={isBusy}
            onClick={onRegenerateAll}
          >
            {regeneratingTarget === 'all' ? 'Regenerating...' : 'Regenerate All'}
          </Button>
          <Button
            variant="secondary"
            icon={copiedAll ? Check : Copy}
            disabled={isBusy}
            onClick={handleCopyAll}
            className={copiedAll ? 'text-[var(--status-success)]' : ''}
          >
            {copiedAll ? 'Copied All' : 'Copy All'}
          </Button>
          <Button
            variant="secondary"
            icon={Download}
            disabled={isBusy}
            onClick={() => onExportPackage?.('md')}
          >
            Export .md
          </Button>
          <Button
            variant="ghost"
            icon={Download}
            disabled={isBusy}
            onClick={() => onExportPackage?.('txt')}
          >
            .txt
          </Button>
        </div>
      </div>

      {error ? (
        <div className="mt-6">
          <ErrorState
            title={error.title}
            message={error.message}
            retryable={Boolean(error.retryable)}
            onRetry={onRetry}
            onDismiss={onDismissError}
          />
        </div>
      ) : null}

      <div className="mt-7 flex flex-col gap-8">
        {/* 1. Five Editable Title Suggestions */}
        <section aria-labelledby="section-title-suggestions">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <SectionHeading id="section-title-suggestions">
                1. Title Suggestions
              </SectionHeading>
              <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
                Select a preferred title or edit any line directly.
              </p>
            </div>
            <Button
              variant="ghost"
              icon={RotateCw}
              disabled={isBusy}
              onClick={() => onRegenerateSection('titles')}
              className="h-[38px] px-2.5 text-[12px] sm:h-[32px]"
            >
              {regeneratingTarget === 'titles' ? 'Regenerating...' : 'Regenerate'}
            </Button>
          </div>

          <div
            role="radiogroup"
            aria-label="YouTube title options"
            className={`flex flex-col divide-y divide-[var(--border-subtle)] overflow-hidden rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-opacity duration-150 ${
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
                  className={`flex items-center gap-1.5 px-2.5 py-2 transition-colors duration-150 sm:gap-3 sm:px-3.5 sm:py-2.5 ${
                    isSelected ? 'bg-[var(--accent-light)]' : 'bg-[var(--bg-surface)]'
                  }`}
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={`Select title option ${index + 1} as preferred`}
                    disabled={isBusy}
                    onClick={() => onSelectTitle(index)}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full sm:h-7 sm:w-7"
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
                    tone={isSelected ? 'accent' : 'secondary'}
                    className="hidden shrink-0 font-medium sm:inline"
                  >
                    0{index + 1}
                  </MonoMeta>

                  <input
                    type="text"
                    aria-label={`Edit title option ${index + 1}`}
                    maxLength={120}
                    disabled={isBusy}
                    value={title}
                    onChange={(event) => onEditTitle(index, event.target.value)}
                    className="min-w-0 flex-1 rounded-[6px] border border-transparent bg-transparent px-2.5 py-1.5 text-[15px] font-medium leading-6 text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--border-strong)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:shadow-[var(--focus-ring-shadow)] focus:outline-none"
                  />

                  <MonoMeta
                    className={`hidden shrink-0 md:inline ${
                      charCount > 100 ? 'font-medium text-[var(--status-warning)]' : ''
                    }`}
                  >
                    {charCount}/100
                  </MonoMeta>

                  <CopyActionButton
                    text={title}
                    copySubject={`Title ${index + 1}`}
                    onCopied={onNotifyCopied}
                    onCopyError={onCopyError}
                  />
                </div>
              );
            })}
          </div>

          {isSelectedTitleEmpty ? (
            <p
              role="status"
              className="mt-2.5 text-[12px] font-medium leading-4 text-[var(--status-warning)]"
            >
              Your preferred title is currently empty. Add text or select another option
              before copying all or exporting.
            </p>
          ) : null}
        </section>

        {/* 2. Recommended Title & Rationale */}
        <section
          aria-labelledby="section-recommended-title"
          className="border-t border-[var(--border-subtle)] pt-7"
        >
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <SectionHeading id="section-recommended-title">
                2. Recommended Title & Rationale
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

          <div className="rounded-[10px] border border-[var(--accent-border)] bg-[var(--accent-light)] p-5">
            <p className="studio-display text-[24px] leading-[30px] tracking-[-0.015em] text-[var(--text-primary)] [overflow-wrap:anywhere] sm:text-[26px] sm:leading-[32px]">
              {result.recommendedTitle}
            </p>
            <BodyText className="mt-2 text-[14px] leading-[22px] text-[var(--text-secondary)] [overflow-wrap:anywhere]">
              {result.recommendationReason}
            </BodyText>

            {isSelectedTitleEmpty ? (
              <div
                role="status"
                className="mt-3.5 flex items-center gap-2 rounded-[8px] border border-[var(--status-warning-border)] bg-[var(--status-warning-tint)] px-3 py-2"
              >
                <AlertTriangle
                  className="h-4 w-4 shrink-0 text-[var(--status-warning)]"
                  aria-hidden="true"
                />
                <span className="text-[12px] font-medium text-[var(--text-primary)]">
                  Selected title is empty — enter a title or choose another option above.
                </span>
              </div>
            ) : differsFromRecommendation ? (
              <div className="mt-3.5 flex flex-wrap items-baseline gap-2 rounded-[8px] border border-[var(--accent-border)] bg-[var(--bg-surface)] px-3.5 py-2.5">
                <span className="text-[12px] font-semibold text-[var(--accent-primary)]">
                  Selected Title:
                </span>
                <span className="text-[13px] font-medium text-[var(--text-primary)] [overflow-wrap:anywhere]">
                  {activeSelectedTitle}
                </span>
              </div>
            ) : null}
          </div>
        </section>

        {/* 3. YouTube Description */}
        <section
          aria-labelledby="section-youtube-description"
          className="border-t border-[var(--border-subtle)] pt-7"
        >
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <SectionHeading id="section-youtube-description">
              3. YouTube Description
            </SectionHeading>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <MonoMeta>{result.description.length} chars</MonoMeta>
              <Button
                variant="ghost"
                icon={RotateCw}
                disabled={isBusy}
                onClick={() => onRegenerateSection('description')}
                className="h-[38px] px-2.5 text-[12px] sm:h-[32px]"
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
            rows={6}
            disabled={isBusy}
            value={result.description}
            onChange={(event) => onEditDescription(event.target.value)}
            className={`w-full min-h-[164px] resize-y rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 text-[15px] leading-[1.65] text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:shadow-[var(--focus-ring-shadow)] focus:outline-none disabled:bg-[var(--bg-secondary)] disabled:opacity-60 ${
              regeneratingTarget === 'description' || regeneratingTarget === 'all'
                ? 'opacity-55'
                : ''
            }`}
          />
        </section>

        {/* 4. Editable Hashtags */}
        <section
          aria-labelledby="section-hashtags"
          className="border-t border-[var(--border-subtle)] pt-7"
        >
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <SectionHeading id="section-hashtags">4. Hashtags</SectionHeading>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <MonoMeta>{result.hashtags.length} tags</MonoMeta>
              <Button
                variant="ghost"
                icon={RotateCw}
                disabled={isBusy}
                onClick={() => onRegenerateSection('hashtags')}
                className="h-[38px] px-2.5 text-[12px] sm:h-[32px]"
              >
                {regeneratingTarget === 'hashtags' ? 'Regenerating...' : 'Regenerate'}
              </Button>
              <CopyActionButton
                text={result.hashtags.join(' ')}
                label="Copy Tags"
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
                {result.hashtags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex max-w-full items-center gap-1 rounded-full border border-[var(--accent-border)] bg-[var(--accent-light)] py-1 pl-3 pr-1.5 text-[13px] font-medium text-[var(--accent-primary)]"
                  >
                    <span className="truncate">{tag}</span>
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
                ))}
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
                className="h-[44px] flex-1 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors duration-150 hover:border-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:shadow-[var(--focus-ring-shadow)] focus:outline-none disabled:bg-[var(--bg-secondary)] disabled:opacity-55 sm:h-[40px]"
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

        {/* 5. Creative Direction Summary */}
        <section
          aria-labelledby="section-creative-direction"
          className="border-t border-[var(--border-subtle)] pt-7"
        >
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <SectionHeading id="section-creative-direction">
              5. Creative Direction
            </SectionHeading>
            <CopyActionButton
              text={result.creativeDirectionSummary}
              copySubject="Creative direction summary"
              onCopied={onNotifyCopied}
              onCopyError={onCopyError}
            />
          </div>
          <BodyText tone="primary" className="text-[15px] leading-[24px] [overflow-wrap:anywhere]">
            {result.creativeDirectionSummary}
          </BodyText>
        </section>
      </div>
    </Card>
  );
}
