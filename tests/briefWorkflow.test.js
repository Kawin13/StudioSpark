import test from 'node:test';
import assert from 'node:assert/strict';
import { CUSTOM_CATEGORY_VALUE } from '../shared/releaseContract.js';
import {
  clearFieldErrorOnEdit,
  countFilledOptionalFields,
  hasOptionalFieldErrors,
  INITIAL_BRIEF_FORM,
  isBriefFormDirty,
  updateBriefFormField,
} from '../src/utils/briefWorkflow.js';

test('INITIAL_BRIEF_FORM starts empty without fabricated defaults', () => {
  assert.equal(INITIAL_BRIEF_FORM.title, '');
  assert.equal(INITIAL_BRIEF_FORM.genre, '');
  assert.equal(INITIAL_BRIEF_FORM.mood, '');
  assert.equal(INITIAL_BRIEF_FORM.targetAudience, '');
  assert.equal(INITIAL_BRIEF_FORM.language, '');
  assert.equal(isBriefFormDirty(INITIAL_BRIEF_FORM), false);
});

test('switching releaseType resets incompatible preset genre but keeps custom genre', () => {
  const musicForm = {
    ...INITIAL_BRIEF_FORM,
    releaseType: 'music',
    genre: 'Electronic / Synthwave',
  };

  const switchedToFilm = updateBriefFormField(musicForm, 'releaseType', 'film');
  assert.equal(switchedToFilm.releaseType, 'film');
  assert.equal(switchedToFilm.genre, '');

  const customMusicForm = {
    ...INITIAL_BRIEF_FORM,
    releaseType: 'music',
    genre: CUSTOM_CATEGORY_VALUE,
    customGenre: 'Experimental Sound',
  };

  const customSwitched = updateBriefFormField(customMusicForm, 'releaseType', 'film');
  assert.equal(customSwitched.genre, CUSTOM_CATEGORY_VALUE);
  assert.equal(customSwitched.customGenre, 'Experimental Sound');
});

test('changing genre from custom to preset clears customGenre', () => {
  const form = {
    ...INITIAL_BRIEF_FORM,
    genre: CUSTOM_CATEGORY_VALUE,
    customGenre: 'Dark Disco',
  };

  const updated = updateBriefFormField(form, 'genre', 'Pop');
  assert.equal(updated.genre, 'Pop');
  assert.equal(updated.customGenre, '');
});

test('clearFieldErrorOnEdit removes only relevant field errors', () => {
  const errors = {
    title: 'Enter a release title.',
    genre: 'Choose a genre or category.',
    customGenre: 'Specify a custom genre or category.',
    mood: 'Describe the mood or tone.',
  };

  const afterTitleEdit = clearFieldErrorOnEdit(errors, 'title');
  assert.equal(afterTitleEdit.title, undefined);
  assert.ok(afterTitleEdit.mood);

  const afterGenreEdit = clearFieldErrorOnEdit(afterTitleEdit, 'genre');
  assert.equal(afterGenreEdit.genre, undefined);
  assert.equal(afterGenreEdit.customGenre, undefined);
  assert.ok(afterGenreEdit.mood);
});

test('optional field helpers count filled inputs and detect optional errors', () => {
  const form = {
    ...INITIAL_BRIEF_FORM,
    creator: 'Kaelen Vance',
    keywords: 'synth, analog',
  };

  assert.equal(countFilledOptionalFields(form), 2);
  assert.equal(hasOptionalFieldErrors({ title: 'Required' }), false);
  assert.equal(hasOptionalFieldErrors({ language: 'Too long' }), true);
});

test('rapid Music/Film toggling stays safe with partial inputs and resets incompatible genres cleanly', () => {
  let state = { ...INITIAL_BRIEF_FORM, title: 'Harbor', genre: 'Pop', mood: 'Atmospheric' };
  for (let i = 0; i < 20; i += 1) {
    state = updateBriefFormField(state, 'releaseType', i % 2 === 0 ? 'film' : 'music');
  }
  assert.equal(state.releaseType, 'music');
  assert.equal(state.genre, '');
  assert.equal(state.title, 'Harbor');
  assert.equal(state.mood, 'Atmospheric');

  const safeFromNull = updateBriefFormField(null, 'releaseType', 'film');
  assert.equal(safeFromNull.releaseType, 'film');
  assert.equal(safeFromNull.title, '');
});
