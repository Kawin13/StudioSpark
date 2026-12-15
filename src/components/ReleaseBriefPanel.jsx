import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Film, Music, RotateCcw, Sparkles } from 'lucide-react';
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
import { Card } from './ui/Card.jsx';
import { InputField, SelectField, TextareaField } from './ui/InputField.jsx';
import { SegmentedControl } from './ui/SegmentedControl.jsx';

const RELEASE_TYPE_OPTIONS = [
  { value: 'music', label: 'Music', icon: Music },
  { value: 'film', label: 'Film', icon: Film },
];

export function ReleaseBriefPanel({
  brief,
  fieldErrors = {},
  isDirty = false,
  isSubmitting = false,
  hasGeneratedResult = false,
  onFieldChange,
  onReset,
  onSubmit,
}) {
  const [showOptional, setShowOptional] = useState(false);
  const formRef = useRef(null);
  const isMusic = brief.releaseType === 'music';
  const categories = getCategoryOptionsForType(brief.releaseType);
  const optionalCount = countFilledOptionalFields(brief);
  const parsedKeywords = parseKeywords(brief.keywords);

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
    <Card
      eyebrow="Step 1"
      title="Release Brief"
      className="sm:p-7"
      actions={
        <div className="flex items-center gap-2">
          {isDirty ? (
            <Button
              variant="ghost"
              icon={RotateCcw}
              onClick={onReset}
              disabled={isSubmitting}
              className="h-[34px] px-2.5 text-[12px]"
            >
              Reset
            </Button>
          ) : null}
        </div>
      }
    >
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className={`flex flex-col gap-4 transition-opacity duration-150 ${
          isSubmitting ? 'opacity-70' : ''
        }`}
        noValidate
      >
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium leading-4 text-[var(--text-primary)]">
            Release Type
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

        <InputField
          label="Release Title"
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SelectField
            label="Genre / Category"
            name="genre"
            required
            disabled={isSubmitting}
            value={brief.genre}
            error={fieldErrors.genre}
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

          <InputField
            label="Mood"
            name="mood"
            required
            disabled={isSubmitting}
            maxLength={FIELD_LIMITS.mood.max}
            value={brief.mood}
            error={fieldErrors.mood}
            onChange={(event) => onFieldChange('mood', event.target.value)}
            placeholder={
              isMusic ? 'e.g., Nocturnal, driving' : 'e.g., Tense, atmospheric'
            }
          />
        </div>

        {brief.genre === CUSTOM_CATEGORY_VALUE ? (
          <InputField
            label="Custom Genre / Category"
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
          label="Target Audience"
          name="targetAudience"
          required
          disabled={isSubmitting}
          maxLength={FIELD_LIMITS.targetAudience.max}
          value={brief.targetAudience}
          error={fieldErrors.targetAudience}
          onChange={(event) => onFieldChange('targetAudience', event.target.value)}
          placeholder={
            isMusic
              ? 'e.g., Late-night electronic & soundtrack listeners'
              : 'e.g., Independent cinema & thriller audiences'
          }
        />

        <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
          <button
            type="button"
            aria-expanded={showOptional}
            aria-controls="optional-creative-details"
            onClick={() => setShowOptional((prev) => !prev)}
            className="flex w-full items-center justify-between gap-3 rounded-[8px] px-3.5 py-3 text-left transition-colors duration-150 hover:bg-[var(--bg-secondary)]"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-medium text-[var(--text-primary)]">
                  Optional Creative Details
                </span>
                {optionalCount > 0 ? (
                  <Badge variant="accent">{optionalCount} added</Badge>
                ) : null}
              </div>
              <p className="mt-0.5 truncate text-[12px] text-[var(--text-secondary)]">
                {isMusic ? 'Artist' : 'Director'}, context, language, direction, keywords, CTA
              </p>
            </div>
            {showOptional ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
            )}
          </button>

          {showOptional ? (
            <div
              id="optional-creative-details"
              className="flex flex-col gap-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 rounded-b-[8px]"
            >
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <InputField
                  label={isMusic ? 'Artist or Label' : 'Director or Studio'}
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
                  label="Language"
                  name="language"
                  optionalLabel
                  disabled={isSubmitting}
                  maxLength={FIELD_LIMITS.language.max}
                  value={brief.language}
                  error={fieldErrors.language}
                  onChange={(event) => onFieldChange('language', event.target.value)}
                  placeholder="e.g., English"
                />
              </div>

              <InputField
                label="Release Context"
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

              <TextareaField
                label="Creative Direction"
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
                    ? 'e.g., analog synth, night drive, visualizer'
                    : 'e.g., short film, 35mm, neo-noir'
                }
              />

              <InputField
                label="Call to Action"
                name="callToAction"
                optionalLabel
                disabled={isSubmitting}
                maxLength={FIELD_LIMITS.callToAction.max}
                value={brief.callToAction}
                error={fieldErrors.callToAction}
                onChange={(event) => onFieldChange('callToAction', event.target.value)}
                placeholder={
                  isMusic
                    ? 'e.g., Stream the full EP on all platforms'
                    : 'e.g., Watch the full film and subscribe'
                }
              />
            </div>
          ) : null}
        </div>

        <div className="mt-1 flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-4">
          <Button
            type="submit"
            variant="primary"
            fullWidth
            icon={Sparkles}
            disabled={isSubmitting}
          >
            {isSubmitting
              ? 'Generating Ideas...'
              : hasGeneratedResult
                ? 'Regenerate Ideas'
                : 'Generate Ideas'}
          </Button>
          <p className="text-center text-[12px] text-[var(--text-secondary)]">
            {isSubmitting
              ? 'Connecting with Gemini studio endpoint...'
              : 'Produces 5 titles, recommendation, description & hashtags'}
          </p>
        </div>
      </form>
    </Card>
  );
}
