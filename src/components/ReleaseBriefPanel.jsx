import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  Clapperboard,
  FileText,
  Music2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  CUSTOM_CATEGORY_VALUE,
  FIELD_LIMITS,
  getCategoryOptionsForType,
  parseKeywords,
} from '../../shared/releaseContract.js';
import {
  countFilledOptionalFields,
  hasOptionalFieldErrors,
} from '../utils/briefWorkflow.js';
import { Badge } from './ui/Badge.jsx';
import { Button } from './ui/Button.jsx';
import { InputField, SelectField, TextareaField } from './ui/InputField.jsx';
import { SegmentedControl } from './ui/SegmentedControl.jsx';
import { Eyebrow } from './ui/Typography.jsx';

const RELEASE_TYPE_OPTIONS = [
  { value: 'music', label: 'Music', hint: 'Single, EP, Album', icon: Music2 },
  { value: 'film', label: 'Film', hint: 'Short, Trailer, Feature', icon: Clapperboard },
];

const MOOD_SUGGESTIONS = {
  music: ['Nocturnal', 'Driving', 'Melancholic', 'Warm analog', 'Euphoric'],
  film: ['Atmospheric', 'Suspenseful', 'Melancholic', 'Intimate', 'Poetic'],
};

export function ReleaseBriefPanel({
  brief,
  fieldErrors = {},
  isDirty = false,
  isSampleBrief = false,
  isSubmitting = false,
  hasGeneratedResult = false,
  titleInputRef = null,
  onFieldChange,
  onLoadSampleBrief = null,
  onReset,
  onSubmit,
  onBackToResults = null,
}) {
  const [showOptional, setShowOptional] = useState(false);
  const formRef = useRef(null);
  const safeBrief = brief && typeof brief === 'object' ? brief : {};
  const releaseType = safeBrief.releaseType === 'film' ? 'film' : 'music';
  const isMusic = releaseType === 'music';
  const categories = getCategoryOptionsForType(releaseType);
  const optionalCount = countFilledOptionalFields(safeBrief);
  const parsedKeywords = parseKeywords(safeBrief.keywords);
  const hasAnyRequiredInput = Boolean(
    String(safeBrief.title || '').trim() ||
      String(safeBrief.genre || '').trim() ||
      String(safeBrief.customGenre || '').trim() ||
      String(safeBrief.mood || '').trim() ||
      String(safeBrief.targetAudience || '').trim()
  );

  useEffect(() => {
    if (hasOptionalFieldErrors(fieldErrors)) {
      setShowOptional(true);
    }
  }, [fieldErrors]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const result = onSubmit();
    if (result && !result.valid && !result.duplicateBlocked) {
      window.requestAnimationFrame(() => {
        const firstInvalid = formRef.current?.querySelector('[aria-invalid="true"]');
        firstInvalid?.focus();
      });
    }
  };

  return (
    <section
      aria-label="Release brief composer"
      className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-8"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
        <Eyebrow tone="secondary">Briefing Details</Eyebrow>
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {onLoadSampleBrief ? (
            <Button
              variant="ghost"
              icon={FileText}
              onClick={() => onLoadSampleBrief(brief.releaseType)}
              disabled={isSubmitting}
              className="h-[44px] px-2.5 text-[12px] sm:h-[34px]"
            >
              Try sample brief
            </Button>
          ) : null}
          {onBackToResults ? (
            <Button
              variant="ghost"
              icon={ArrowLeft}
              onClick={onBackToResults}
              disabled={isSubmitting}
              className="h-[44px] px-2.5 text-[12px] sm:h-[34px]"
            >
              Back to Results
            </Button>
          ) : null}
          {isDirty ? (
            <Button
              variant="ghost"
              icon={RotateCcw}
              onClick={onReset}
              disabled={isSubmitting}
              className="h-[44px] px-2.5 text-[12px] sm:h-[34px]"
            >
              Reset
            </Button>
          ) : null}
        </div>
      </div>

      {isSampleBrief ? (
        <div
          role="status"
          className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-[var(--accent-border)] bg-[var(--accent-light)] px-3.5 py-2.5"
        >
          <p className="text-[12px] font-medium text-[var(--text-primary)]">
            <span className="font-semibold text-[var(--accent-primary)]">Sample brief loaded</span>
            {' '}— edit any field or click Generate Ideas when ready.
          </p>
        </div>
      ) : null}

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className={`flex flex-col gap-5 transition-opacity duration-150 ${
          isSubmitting ? 'opacity-70' : ''
        }`}
        noValidate
      >
        <div className="flex flex-col gap-1.5">
          <span className="text-[12px] font-medium leading-4 tracking-[0.01em] text-[var(--text-primary)] sm:text-[13px]">
            Release type
            <span className="ml-0.5 text-[var(--accent-primary)]" aria-hidden="true">
              *
            </span>
          </span>
          <SegmentedControl
            ariaLabel="Release type"
            variant="choice"
            disabled={isSubmitting}
            options={RELEASE_TYPE_OPTIONS}
            value={brief.releaseType}
            onChange={(nextType) => {
              if (!isSubmitting) {
                onFieldChange('releaseType', nextType);
              }
            }}
          />
          {fieldErrors.releaseType ? (
            <p className="text-[12px] leading-4 text-[var(--status-error)]" role="alert">
              {fieldErrors.releaseType}
            </p>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_172px]">
          <InputField
            ref={titleInputRef}
            label="Release title"
            name="title"
            required
            disabled={isSubmitting}
            maxLength={FIELD_LIMITS.title.max}
            value={brief.title}
            error={fieldErrors.title}
            onChange={(event) => onFieldChange('title', event.target.value)}
            placeholder={
              isMusic ? 'e.g., Midnight Signal' : 'e.g., The Last Projectionist'
            }
          />

          <InputField
            label="Language"
            name="language"
            optionalLabel
            disabled={isSubmitting}
            maxLength={FIELD_LIMITS.language.max}
            value={brief.language}
            error={fieldErrors.language}
            helperText="Output copy language"
            onChange={(event) => onFieldChange('language', event.target.value)}
            placeholder="e.g., English"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-start">
          <SelectField
            label="Genre or category"
            name="genre"
            required
            disabled={isSubmitting}
            value={brief.genre}
            error={fieldErrors.genre}
            helperText="Guides search framing and tags"
            placeholder={isMusic ? 'Select music genre' : 'Select film category'}
            onChange={(event) => onFieldChange('genre', event.target.value)}
          >
            {categories.map((category) => (
              <option key={category} value={category} className="bg-[var(--bg-surface)]">
                {category}
              </option>
            ))}
            <option value={CUSTOM_CATEGORY_VALUE} className="bg-[var(--bg-surface)]">
              Other (Specify)
            </option>
          </SelectField>

          <div className="flex flex-col gap-2">
            <InputField
              label="Mood or tone"
              name="mood"
              required
              disabled={isSubmitting}
              maxLength={FIELD_LIMITS.mood.max}
              value={brief.mood}
              error={fieldErrors.mood}
              onChange={(event) => onFieldChange('mood', event.target.value)}
              placeholder={
                isMusic
                  ? 'e.g., Nocturnal, driving'
                  : 'e.g., Atmospheric, tense'
              }
            />
            <div className="flex flex-wrap items-center gap-1.5" aria-label="Quick mood suggestions">
              {(MOOD_SUGGESTIONS[releaseType] || MOOD_SUGGESTIONS.music).map((chip) => {
                const moodText = String(safeBrief.mood || '');
                const currentTokens = moodText
                  .split(',')
                  .map((s) => s.trim().toLowerCase())
                  .filter(Boolean);
                const isIncluded = currentTokens.includes(chip.toLowerCase());

                return (
                  <button
                    key={`${releaseType}-${chip}`}
                    type="button"
                    disabled={isSubmitting}
                    aria-pressed={isIncluded}
                    onClick={() => {
                      if (isSubmitting) return;
                      const existing = moodText
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean);
                      const next = isIncluded
                        ? existing.filter((s) => s.toLowerCase() !== chip.toLowerCase())
                        : [...existing, chip];
                      onFieldChange('mood', next.join(', '));
                    }}
                    className={`min-h-[44px] rounded-[3px] border px-2.5 py-1.5 text-[12px] font-medium leading-none transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-[30px] sm:py-1 ${
                      isIncluded
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-light)] text-[var(--accent-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isIncluded ? `− ${chip}` : `+ ${chip}`}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {brief.genre === CUSTOM_CATEGORY_VALUE ? (
          <InputField
            label="Custom genre or category"
            name="customGenre"
            required
            disabled={isSubmitting}
            maxLength={FIELD_LIMITS.genre.max}
            value={brief.customGenre}
            error={fieldErrors.customGenre}
            onChange={(event) => onFieldChange('customGenre', event.target.value)}
            placeholder={isMusic ? 'e.g., Dark Disco' : 'e.g., Mockumentary'}
          />
        ) : null}

        <InputField
          label="Target audience"
          name="targetAudience"
          required
          disabled={isSubmitting}
          maxLength={FIELD_LIMITS.targetAudience.max}
          value={brief.targetAudience}
          error={fieldErrors.targetAudience}
          helperText={
            isMusic
              ? 'Describe listener tastes, scenes, or moods (e.g., midnight drivers, lo-fi study playlists).'
              : 'Describe viewer tastes or viewing context (e.g., festival film fans, A24 thriller viewers).'
          }
          onChange={(event) => onFieldChange('targetAudience', event.target.value)}
          placeholder={
            isMusic
              ? 'e.g., Late-night synthwave & electronic fans'
              : 'e.g., Indie cinema & festival audiences'
          }
        />

        <div className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-input)]">
          <button
            type="button"
            aria-expanded={showOptional}
            aria-controls="optional-creative-details"
            onClick={() => setShowOptional((prev) => !prev)}
            className="flex w-full items-center justify-between gap-3 rounded-[4px] px-4 py-3 text-left transition-colors duration-150 hover:bg-[var(--bg-secondary)]"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-medium text-[var(--text-primary)]">
                  Optional creative details
                </span>
                {optionalCount > 0 ? (
                  <Badge variant="accent">{optionalCount} added</Badge>
                ) : null}
              </div>
              <p className="mt-0.5 truncate text-[12px] text-[var(--text-secondary)]">
                {isMusic ? 'Artist or label' : 'Director or studio'}, context, direction, keywords, CTA
              </p>
            </div>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform duration-200 ease-out ${
                showOptional ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          <div
            id="optional-creative-details"
            aria-hidden={!showOptional}
            inert={!showOptional}
            className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
              showOptional
                ? 'grid-rows-[1fr] opacity-100'
                : 'pointer-events-none grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="overflow-hidden">
              <div className="flex flex-col gap-4 rounded-b-[4px] border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <InputField
                    label={isMusic ? 'Artist or label' : 'Director or studio'}
                    name="creator"
                    optionalLabel
                    disabled={isSubmitting}
                    maxLength={FIELD_LIMITS.creator.max}
                    value={brief.creator}
                    error={fieldErrors.creator}
                    onChange={(event) => onFieldChange('creator', event.target.value)}
                    placeholder={isMusic ? 'e.g., Kaelen Vance' : 'e.g., Mira Solis'}
                  />

                  <InputField
                    label="Release context"
                    name="releaseContext"
                    optionalLabel
                    disabled={isSubmitting}
                    maxLength={FIELD_LIMITS.releaseContext.max}
                    value={brief.releaseContext}
                    error={fieldErrors.releaseContext}
                    onChange={(event) => onFieldChange('releaseContext', event.target.value)}
                    placeholder={
                      isMusic
                        ? 'e.g., Lead single visualizer premiere'
                        : 'e.g., Official festival trailer release'
                    }
                  />
                </div>

                <TextareaField
                  label="Creative direction"
                  name="creativeDirection"
                  optionalLabel
                  rows={2}
                  disabled={isSubmitting}
                  maxLength={FIELD_LIMITS.creativeDirection.max}
                  showCounter
                  value={brief.creativeDirection}
                  error={fieldErrors.creativeDirection}
                  onChange={(event) => onFieldChange('creativeDirection', event.target.value)}
                  placeholder={
                    isMusic
                      ? 'e.g., Analog hardware aesthetic, understated editorial tone'
                      : 'e.g., 35mm neo-noir framing, intrigue without spoilers'
                  }
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <InputField
                    label="Keywords"
                    name="keywords"
                    optionalLabel
                    disabled={isSubmitting}
                    maxLength={FIELD_LIMITS.keywordsRaw.max}
                    value={brief.keywords}
                    error={fieldErrors.keywords}
                    helperText={
                      parsedKeywords.length > 0
                        ? `${parsedKeywords.length}/${FIELD_LIMITS.keywordsCount.max} keywords ready`
                        : 'Separate with commas (up to 10)'
                    }
                    onChange={(event) => onFieldChange('keywords', event.target.value)}
                    placeholder={
                      isMusic
                        ? 'e.g., analog synth, night drive'
                        : 'e.g., short film, 35mm, neo-noir'
                    }
                  />

                  <InputField
                    label="Call to action"
                    name="callToAction"
                    optionalLabel
                    disabled={isSubmitting}
                    maxLength={FIELD_LIMITS.callToAction.max}
                    value={brief.callToAction}
                    error={fieldErrors.callToAction}
                    onChange={(event) => onFieldChange('callToAction', event.target.value)}
                    placeholder={
                      isMusic
                        ? 'e.g., Stream the EP everywhere'
                        : 'e.g., Watch the full film and subscribe'
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-1 flex flex-col gap-2.5 border-t border-[var(--border-subtle)] pt-5">
          <Button
            type="submit"
            variant="primary"
            fullWidth
            icon={Sparkles}
            disabled={isSubmitting || !hasAnyRequiredInput}
          >
            {isSubmitting
              ? 'Generating Ideas...'
              : hasGeneratedResult
                ? 'Regenerate All'
                : 'Generate Ideas'}
          </Button>
          <p className="text-center text-[12px] text-[var(--text-secondary)]">
            {isSubmitting
              ? 'Preparing titles, editorial rationale, description, and hashtags...'
              : !hasAnyRequiredInput
                ? 'Enter release title, genre, mood, and target audience to enable generation.'
                : 'Prepares 5 title ideas, a recommended pick, a YouTube description, and hashtags.'}
          </p>
        </div>
      </form>
    </section>
  );
}
