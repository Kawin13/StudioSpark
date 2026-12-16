import {
  CUSTOM_CATEGORY_VALUE,
  isPresetCategory,
} from '../../shared/releaseContract.js';

export const INITIAL_BRIEF_FORM = {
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
};

export const OPTIONAL_BRIEF_FIELDS = [
  'creator',
  'releaseContext',
  'language',
  'creativeDirection',
  'keywords',
  'callToAction',
];

export function countFilledOptionalFields(form) {
  return OPTIONAL_BRIEF_FIELDS.filter(
    (key) => typeof form[key] === 'string' && form[key].trim().length > 0
  ).length;
}

export function isBriefFormDirty(form) {
  return Object.keys(INITIAL_BRIEF_FORM).some(
    (key) => form[key] !== INITIAL_BRIEF_FORM[key]
  );
}

export function updateBriefFormField(form, field, value) {
  const safeForm = form && typeof form === 'object' ? { ...INITIAL_BRIEF_FORM, ...form } : { ...INITIAL_BRIEF_FORM };

  if (field === 'releaseType') {
    const normalizedType = value === 'film' ? 'film' : 'music';
    if (normalizedType === safeForm.releaseType) {
      return safeForm;
    }

    const keepGenre =
      safeForm.genre === CUSTOM_CATEGORY_VALUE || isPresetCategory(normalizedType, safeForm.genre);

    return {
      ...safeForm,
      releaseType: normalizedType,
      genre: keepGenre ? safeForm.genre : '',
      customGenre: keepGenre ? safeForm.customGenre : '',
    };
  }

  if (field === 'genre' && value !== CUSTOM_CATEGORY_VALUE) {
    return {
      ...safeForm,
      genre: typeof value === 'string' ? value : '',
      customGenre: '',
    };
  }

  return {
    ...safeForm,
    [field]: typeof value === 'string' ? value : String(value ?? ''),
  };
}

export function clearFieldErrorOnEdit(fieldErrors, field) {
  if (!fieldErrors || Object.keys(fieldErrors).length === 0) {
    return fieldErrors;
  }

  const next = { ...fieldErrors };
  delete next[field];

  if (field === 'releaseType' || field === 'genre') {
    delete next.genre;
    delete next.customGenre;
  }

  return next;
}

export function hasOptionalFieldErrors(fieldErrors) {
  return OPTIONAL_BRIEF_FIELDS.some((key) => Boolean(fieldErrors?.[key]));
}

export function toBriefFormState(brief) {
  if (!brief || typeof brief !== 'object') {
    return { ...INITIAL_BRIEF_FORM };
  }

  const releaseType = brief.releaseType === 'film' ? 'film' : 'music';
  const rawGenre = typeof brief.genre === 'string' ? brief.genre : '';
  const rawCustomGenre = typeof brief.customGenre === 'string' ? brief.customGenre : '';

  let genre = rawGenre;
  let customGenre = rawCustomGenre;

  if (
    rawGenre &&
    rawGenre !== CUSTOM_CATEGORY_VALUE &&
    !isPresetCategory(releaseType, rawGenre)
  ) {
    genre = CUSTOM_CATEGORY_VALUE;
    customGenre = rawGenre;
  }

  const keywords = Array.isArray(brief.keywords)
    ? brief.keywords.join(', ')
    : typeof brief.keywords === 'string'
      ? brief.keywords
      : '';

  return {
    releaseType,
    title: typeof brief.title === 'string' ? brief.title : '',
    genre,
    customGenre,
    mood: typeof brief.mood === 'string' ? brief.mood : '',
    targetAudience: typeof brief.targetAudience === 'string' ? brief.targetAudience : '',
    creator: typeof brief.creator === 'string' ? brief.creator : '',
    releaseContext: typeof brief.releaseContext === 'string' ? brief.releaseContext : '',
    language: typeof brief.language === 'string' ? brief.language : '',
    creativeDirection:
      typeof brief.creativeDirection === 'string' ? brief.creativeDirection : '',
    keywords,
    callToAction: typeof brief.callToAction === 'string' ? brief.callToAction : '',
  };
}
