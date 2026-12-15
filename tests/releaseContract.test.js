import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CUSTOM_CATEGORY_VALUE,
  FIELD_LIMITS,
  getCategoryOptionsForType,
  parseKeywords,
  sanitizeText,
  validateGeneratedContent,
  validateReleaseBrief,
} from '../shared/releaseContract.js';

test('getCategoryOptionsForType returns distinct options for Music and Film', () => {
  const musicOptions = getCategoryOptionsForType('music');
  const filmOptions = getCategoryOptionsForType('film');

  assert.ok(musicOptions.includes('Electronic / Synthwave'));
  assert.ok(!musicOptions.includes('Documentary'));
  assert.ok(filmOptions.includes('Documentary'));
  assert.ok(!filmOptions.includes('Hip-Hop / Rap'));
});

test('validateReleaseBrief flags missing required fields without failing optional ones', () => {
  const result = validateReleaseBrief({
    releaseType: 'music',
    title: '',
    genre: '',
    customGenre: '',
    mood: '',
    targetAudience: '',
    creator: '',
    releaseContext: '',
    language: '',
    creativeDirection: '',
    keywords: '',
    callToAction: '',
  });

  assert.equal(result.valid, false);
  assert.equal(result.brief, null);
  assert.ok(result.fieldErrors.title);
  assert.ok(result.fieldErrors.genre);
  assert.ok(result.fieldErrors.mood);
  assert.ok(result.fieldErrors.targetAudience);
  assert.equal(result.fieldErrors.releaseType, undefined);
  assert.equal(result.fieldErrors.creator, undefined);
  assert.equal(result.fieldErrors.language, undefined);
});

test('validateReleaseBrief accepts minimal required fields and produces null/empty optional values', () => {
  const result = validateReleaseBrief({
    releaseType: 'film',
    title: '  The Last Projectionist  ',
    genre: 'Narrative Short',
    customGenre: '',
    mood: 'Tense, atmospheric',
    targetAudience: 'Independent cinema audiences',
  });

  assert.equal(result.valid, true);
  assert.deepEqual(result.fieldErrors, {});
  assert.deepEqual(result.brief, {
    releaseType: 'film',
    title: 'The Last Projectionist',
    genre: 'Narrative Short',
    mood: 'Tense, atmospheric',
    targetAudience: 'Independent cinema audiences',
    creator: null,
    releaseContext: null,
    language: null,
    creativeDirection: null,
    keywords: [],
    callToAction: null,
  });
});

test('validateReleaseBrief handles custom category selection and validation', () => {
  const missingCustom = validateReleaseBrief({
    releaseType: 'music',
    title: 'Midnight Signal',
    genre: CUSTOM_CATEGORY_VALUE,
    customGenre: '',
    mood: 'Nocturnal',
    targetAudience: 'Synthwave fans',
  });

  assert.equal(missingCustom.valid, false);
  assert.ok(missingCustom.fieldErrors.customGenre);

  const validCustom = validateReleaseBrief({
    releaseType: 'music',
    title: 'Midnight Signal',
    genre: CUSTOM_CATEGORY_VALUE,
    customGenre: 'Dark Disco',
    mood: 'Nocturnal',
    targetAudience: 'Synthwave fans',
  });

  assert.equal(validCustom.valid, true);
  assert.equal(validCustom.brief.genre, 'Dark Disco');
});

test('validateReleaseBrief enforces optional field max lengths and parses keywords', () => {
  const tooLong = validateReleaseBrief({
    releaseType: 'music',
    title: 'Midnight Signal',
    genre: 'Electronic / Synthwave',
    mood: 'Driving',
    targetAudience: 'Electronic music listeners',
    language: 'A'.repeat(FIELD_LIMITS.language.max + 1),
    callToAction: 'B'.repeat(FIELD_LIMITS.callToAction.max + 1),
  });

  assert.equal(tooLong.valid, false);
  assert.ok(tooLong.fieldErrors.language);
  assert.ok(tooLong.fieldErrors.callToAction);

  const parsed = parseKeywords(
    'synthwave, Night Drive, Synthwave, analog synth, 1, 2, 3, 4, 5, 6, 7, 8'
  );
  assert.equal(parsed.length, FIELD_LIMITS.keywordsCount.max);
  assert.equal(parsed[0], 'synthwave');
  assert.equal(parsed[1], 'Night Drive');
});

test('sanitizeText removes control characters and collapses whitespace', () => {
  assert.equal(sanitizeText('  Hello\u0000\n\tWorld  '), 'Hello World');
});

test('validateGeneratedContent validates structured AI output and normalizes hashtags', () => {
  const valid = validateGeneratedContent({
    titleSuggestions: ['Title A', 'Title B', 'Title C', 'Title D', 'Title E'],
    recommendedTitle: 'Title A',
    recommendationReason: 'Clear audience appeal.',
    creativeDirectionSummary: 'Editorial late-night framing.',
    description: 'Line 1\n\nLine 2',
    hashtags: ['Synthwave', '#Night Drive', '#synthwave', '#ElectronicMusic'],
  });

  assert.equal(valid.valid, true);
  assert.deepEqual(valid.data.hashtags, [
    '#Synthwave',
    '#NightDrive',
    '#ElectronicMusic',
  ]);

  const duplicateTitles = validateGeneratedContent({
    titleSuggestions: ['Same', 'same', 'C', 'D', 'E'],
    recommendedTitle: 'Same',
    recommendationReason: 'Reason',
    creativeDirectionSummary: 'Summary',
    description: 'Desc',
    hashtags: ['#A', '#B', '#C'],
  });
  assert.equal(duplicateTitles.valid, false);

  const withDetails = validateGeneratedContent({
    titleSuggestions: ['Title A', 'Title B', 'Title C', 'Title D', 'Title E'],
    titleDetails: [
      { strategy: 'Search-focused', rationale: 'Targets genre search queries.' },
      { strategy: 'Emotional', rationale: 'Highlights nocturnal mood.' },
      { strategy: 'Curiosity-driven', rationale: 'Creates narrative intrigue.' },
      { strategy: 'Artistic / Editorial', rationale: 'Frames craft and atmosphere.' },
      { strategy: 'Genre / Audience-focused', rationale: 'Speaks directly to synthwave fans.' },
    ],
    recommendedTitle: 'Title A',
    recommendationReason: 'Balanced search clarity.',
    creativeDirectionSummary: 'Editorial late-night framing.',
    description: 'Line 1\n\nLine 2',
    hashtags: ['#Synthwave', '#NightDrive', '#ElectronicMusic'],
  });
  assert.equal(withDetails.valid, true);
  assert.equal(withDetails.data.titleDetails.length, 5);
  assert.equal(withDetails.data.titleDetails[0].strategy, 'Search-focused');
});
