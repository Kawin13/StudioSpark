import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addHashtagToResult,
  findRecommendedTitleIndex,
  formatFullResultPackage,
  getSelectedTitle,
  mergeRegeneratedSection,
  removeHashtagFromResult,
  truncateAtWordBoundary,
  updateDescriptionText,
  updateTitleOption,
} from '../src/utils/resultWorkspace.js';

const BASE_RESULT = {
  titleSuggestions: [
    'Title One',
    'Title Two',
    'Title Three',
    'Title Four',
    'Title Five',
  ],
  recommendedTitle: 'Title Two',
  recommendationReason: 'Strong discovery fit.',
  creativeDirectionSummary: 'Atmospheric electronic positioning.',
  description: 'Initial YouTube description.',
  hashtags: ['#Synthwave', '#MidnightSignal', '#Electronic'],
};

test('findRecommendedTitleIndex matches case-insensitively or falls back to 0', () => {
  assert.equal(findRecommendedTitleIndex(BASE_RESULT.titleSuggestions, 'title two'), 1);
  assert.equal(findRecommendedTitleIndex(BASE_RESULT.titleSuggestions, 'Missing'), 0);
});

test('updateTitleOption and updateDescriptionText edit without mutating original', () => {
  const editedTitle = updateTitleOption(BASE_RESULT, 2, 'Title Three Edited');
  assert.equal(editedTitle.titleSuggestions[2], 'Title Three Edited');
  assert.equal(BASE_RESULT.titleSuggestions[2], 'Title Three');

  const editedDesc = updateDescriptionText(editedTitle, 'Updated description copy.');
  assert.equal(editedDesc.description, 'Updated description copy.');
  assert.equal(BASE_RESULT.description, 'Initial YouTube description.');
});

test('addHashtagToResult normalizes tags, blocks duplicates, and removeHashtagFromResult deletes tags', () => {
  const added = addHashtagToResult(BASE_RESULT, 'Night Drive');
  assert.equal(added.added, true);
  assert.equal(added.tag, '#NightDrive');
  assert.ok(added.result.hashtags.includes('#NightDrive'));

  const duplicate = addHashtagToResult(added.result, '#synthwave');
  assert.equal(duplicate.added, false);
  assert.equal(duplicate.reason, 'duplicate');

  const removed = removeHashtagFromResult(added.result, '#Electronic');
  assert.equal(removed.hashtags.includes('#Electronic'), false);
  assert.equal(removed.hashtags.includes('#NightDrive'), true);
});

test('mergeRegeneratedSection preserves untouched sections and user edits', () => {
  const userEdited = updateDescriptionText(
    addHashtagToResult(BASE_RESULT, 'CustomTag').result,
    'User custom description.'
  );

  const afterTitlesRegen = mergeRegeneratedSection(
    userEdited,
    'titles',
    {
      titleSuggestions: ['New 1', 'New 2', 'New 3', 'New 4', 'New 5'],
      recommendedTitle: 'New 4',
      recommendationReason: 'Better hook.',
    },
    0
  );

  assert.equal(afterTitlesRegen.selectedTitleIndex, 3);
  assert.equal(afterTitlesRegen.result.description, 'User custom description.');
  assert.ok(afterTitlesRegen.result.hashtags.includes('#CustomTag'));

  const afterDescRegen = mergeRegeneratedSection(
    afterTitlesRegen.result,
    'description',
    { description: 'Fresh AI description.' },
    afterTitlesRegen.selectedTitleIndex
  );

  assert.equal(afterDescRegen.selectedTitleIndex, 3);
  assert.equal(afterDescRegen.result.titleSuggestions[3], 'New 4');
  assert.equal(afterDescRegen.result.description, 'Fresh AI description.');
  assert.ok(afterDescRegen.result.hashtags.includes('#CustomTag'));
});

test('formatFullResultPackage includes selected preferred title and hashtags', () => {
  const formatted = formatFullResultPackage(BASE_RESULT, 3);
  assert.ok(formatted.includes('SELECTED TITLE\nTitle Four'));
  assert.ok(formatted.includes('#Synthwave #MidnightSignal #Electronic'));
});

test('getSelectedTitle does not silently fall back when selected title is emptied', () => {
  const cleared = updateTitleOption(BASE_RESULT, 1, '   ');
  assert.equal(getSelectedTitle(cleared, 1), '');
  assert.equal(getSelectedTitle(cleared, 0), 'Title One');
});

test('truncateAtWordBoundary never slices cleanly inside a word', () => {
  const sample = 'A nocturnal electronic track exploring quiet rain-lit streets after midnight across downtown alleys.';
  const truncated = truncateAtWordBoundary(sample, 45);
  assert.ok(truncated.endsWith('…'));
  assert.ok(truncated.length <= 45);
  assert.equal(truncated.includes('explorin…'), false);
  assert.equal(truncateAtWordBoundary('Short line', 45), 'Short line');
});
