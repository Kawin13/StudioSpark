export const RELEASE_TYPES = ['music', 'film'];

export const GENERATION_SECTIONS = ['all', 'titles', 'description', 'hashtags'];

export const TITLE_STRATEGIES = [
  'Search-focused',
  'Emotional',
  'Curiosity-driven',
  'Artistic / Editorial',
  'Genre / Audience-focused',
];

export const TITLE_SOFT_LIMIT = 70;
export const TITLE_HARD_LIMIT = 100;

export const CUSTOM_CATEGORY_VALUE = '__custom__';

export const CATEGORY_OPTIONS = {
  music: [
    'Indie / Alternative',
    'Pop',
    'Hip-Hop / Rap',
    'R&B / Soul',
    'Electronic / Synthwave',
    'Rock / Metal',
    'Jazz / Instrumental',
    'Classical / Score',
    'Ambient / Lo-Fi',
  ],
  film: [
    'Narrative Short',
    'Feature Film',
    'Documentary',
    'Music Video',
    'Animation',
    'Experimental / Art Film',
    'Thriller / Noir',
    'Sci-Fi / Fantasy',
    'Drama',
  ],
};

export const FIELD_LIMITS = {
  title: { min: 2, max: 120 },
  genre: { min: 2, max: 80 },
  mood: { min: 2, max: 80 },
  targetAudience: { min: 4, max: 200 },
  creator: { max: 100 },
  releaseContext: { max: 160 },
  language: { max: 40 },
  creativeDirection: { max: 300 },
  keywordsRaw: { max: 200 },
  keywordsCount: { max: 10 },
  callToAction: { max: 120 },
};

const TITLE_DETAILS_SCHEMA_FIELD = {
  type: 'ARRAY',
  description:
    'Exactly 5 entries aligned 1-for-1 with titleSuggestions (01 Search-focused, 02 Emotional, 03 Curiosity-driven, 04 Artistic / Editorial, 05 Genre / Audience-focused).',
  minItems: 5,
  maxItems: 5,
  items: {
    type: 'OBJECT',
    required: ['strategy', 'rationale'],
    properties: {
      strategy: {
        type: 'STRING',
        description:
          'Exact strategy label: Search-focused, Emotional, Curiosity-driven, Artistic / Editorial, or Genre / Audience-focused.',
      },
      rationale: {
        type: 'STRING',
        description: 'Concise 1-sentence explanation of why this title works for the release.',
      },
    },
  },
};

export const YOUTUBE_IDEA_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  required: [
    'titleSuggestions',
    'titleDetails',
    'recommendedTitle',
    'recommendationReason',
    'creativeDirectionSummary',
    'description',
    'hashtags',
  ],
  properties: {
    titleSuggestions: {
      type: 'ARRAY',
      description:
        'Exactly 5 distinct, creative YouTube video title options tailored to the release.',
      minItems: 5,
      maxItems: 5,
      items: {
        type: 'STRING',
      },
    },
    titleDetails: TITLE_DETAILS_SCHEMA_FIELD,
    recommendedTitle: {
      type: 'STRING',
      description: 'The single strongest YouTube title selected from titleSuggestions.',
    },
    recommendationReason: {
      type: 'STRING',
      description:
        'Concise 1-2 sentence explanation for why the recommended title fits the mood and target audience.',
    },
    creativeDirectionSummary: {
      type: 'STRING',
      description:
        'Concise 2-3 sentence creative direction summary capturing positioning, tone, and audience framing without inventing facts.',
    },
    description: {
      type: 'STRING',
      description:
        'One engaging, natural, publish-ready YouTube video description tailored to the brief.',
    },
    hashtags: {
      type: 'ARRAY',
      description:
        '5 to 10 relevant YouTube hashtags starting with # and containing no spaces.',
      minItems: 5,
      maxItems: 10,
      items: {
        type: 'STRING',
      },
    },
  },
};

export const TITLES_SECTION_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  required: ['titleSuggestions', 'titleDetails', 'recommendedTitle', 'recommendationReason'],
  properties: {
    titleSuggestions: {
      type: 'ARRAY',
      description: 'Exactly 5 fresh, distinct YouTube video title options.',
      minItems: 5,
      maxItems: 5,
      items: { type: 'STRING' },
    },
    titleDetails: TITLE_DETAILS_SCHEMA_FIELD,
    recommendedTitle: {
      type: 'STRING',
      description: 'The single strongest YouTube title selected from titleSuggestions.',
    },
    recommendationReason: {
      type: 'STRING',
      description: 'Concise 1-2 sentence rationale for the recommended title.',
    },
  },
};

export const DESCRIPTION_SECTION_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  required: ['description'],
  properties: {
    description: {
      type: 'STRING',
      description: 'One engaging, natural, publish-ready YouTube video description.',
    },
  },
};

export const HASHTAGS_SECTION_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  required: ['hashtags'],
  properties: {
    hashtags: {
      type: 'ARRAY',
      description:
        '5 to 10 relevant YouTube hashtags starting with # and containing no spaces.',
      minItems: 5,
      maxItems: 10,
      items: { type: 'STRING' },
    },
  },
};

export function sanitizeText(value) {
  if (typeof value !== 'string') {
    return '';
  }
  let cleaned = '';
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code >= 32 && code !== 127) {
      cleaned += value[i];
    } else if (code === 10 || code === 13 || code === 9) {
      cleaned += ' ';
    }
  }
  return cleaned.replace(/\s+/g, ' ').trim();
}

export function sanitizeMultilineText(value) {
  if (typeof value !== 'string') {
    return '';
  }
  let cleaned = '';
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code === 10 || (code >= 32 && code !== 127)) {
      cleaned += value[i];
    } else if (code === 9) {
      cleaned += ' ';
    }
  }
  return cleaned
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function getCategoryOptionsForType(releaseType) {
  return CATEGORY_OPTIONS[releaseType] || CATEGORY_OPTIONS.music;
}

export function isPresetCategory(releaseType, category) {
  return getCategoryOptionsForType(releaseType).includes(category);
}

export function parseKeywords(raw) {
  if (Array.isArray(raw)) {
    const seen = new Set();
    const unique = [];
    for (const entry of raw) {
      const cleaned = sanitizeText(entry);
      if (!cleaned) continue;
      const key = cleaned.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(cleaned);
      }
      if (unique.length >= FIELD_LIMITS.keywordsCount.max) {
        break;
      }
    }
    return unique;
  }

  const normalized = sanitizeText(raw);
  if (!normalized) {
    return [];
  }

  const parts = normalized
    .split(/[,\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);

  const seen = new Set();
  const unique = [];

  for (const part of parts) {
    const key = part.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(part);
    }
    if (unique.length >= FIELD_LIMITS.keywordsCount.max) {
      break;
    }
  }

  return unique;
}

export function resolveGenreValue(formState) {
  const selected = sanitizeText(formState?.genre);
  if (selected === CUSTOM_CATEGORY_VALUE) {
    return sanitizeText(formState?.customGenre);
  }
  return selected;
}

export function validateReleaseBrief(formState) {
  const input = formState && typeof formState === 'object' ? formState : {};
  const fieldErrors = {};

  const releaseType = sanitizeText(input.releaseType);
  if (!RELEASE_TYPES.includes(releaseType)) {
    fieldErrors.releaseType = 'Select either Music or Film.';
  }

  const title = sanitizeText(input.title);
  if (!title) {
    fieldErrors.title = 'Enter a release title.';
  } else if (title.length < FIELD_LIMITS.title.min || title.length > FIELD_LIMITS.title.max) {
    fieldErrors.title = `Release title must be ${FIELD_LIMITS.title.min}–${FIELD_LIMITS.title.max} characters.`;
  }

  const selectedGenre = sanitizeText(input.genre);
  const customGenre = sanitizeText(input.customGenre);
  const resolvedGenre = resolveGenreValue(input);

  if (!selectedGenre) {
    fieldErrors.genre = 'Choose a genre or category.';
  } else if (selectedGenre === CUSTOM_CATEGORY_VALUE) {
    if (!customGenre) {
      fieldErrors.customGenre = 'Specify a custom genre or category.';
    } else if (
      customGenre.length < FIELD_LIMITS.genre.min ||
      customGenre.length > FIELD_LIMITS.genre.max
    ) {
      fieldErrors.customGenre = `Custom genre must be ${FIELD_LIMITS.genre.min}–${FIELD_LIMITS.genre.max} characters.`;
    }
  } else if (
    resolvedGenre.length < FIELD_LIMITS.genre.min ||
    resolvedGenre.length > FIELD_LIMITS.genre.max
  ) {
    fieldErrors.genre = `Genre must be ${FIELD_LIMITS.genre.min}–${FIELD_LIMITS.genre.max} characters.`;
  }

  const mood = sanitizeText(input.mood);
  if (!mood) {
    fieldErrors.mood = 'Describe the mood or tone.';
  } else if (mood.length < FIELD_LIMITS.mood.min || mood.length > FIELD_LIMITS.mood.max) {
    fieldErrors.mood = `Mood must be ${FIELD_LIMITS.mood.min}–${FIELD_LIMITS.mood.max} characters.`;
  }

  const targetAudience = sanitizeText(input.targetAudience);
  if (!targetAudience) {
    fieldErrors.targetAudience = 'Describe your target audience.';
  } else if (
    targetAudience.length < FIELD_LIMITS.targetAudience.min ||
    targetAudience.length > FIELD_LIMITS.targetAudience.max
  ) {
    fieldErrors.targetAudience = `Target audience must be ${FIELD_LIMITS.targetAudience.min}–${FIELD_LIMITS.targetAudience.max} characters.`;
  }

  const creator = sanitizeText(input.creator);
  if (creator.length > FIELD_LIMITS.creator.max) {
    fieldErrors.creator = `Must be ${FIELD_LIMITS.creator.max} characters or fewer.`;
  }

  const releaseContext = sanitizeText(input.releaseContext);
  if (releaseContext.length > FIELD_LIMITS.releaseContext.max) {
    fieldErrors.releaseContext = `Release context must be ${FIELD_LIMITS.releaseContext.max} characters or fewer.`;
  }

  const language = sanitizeText(input.language);
  if (language.length > FIELD_LIMITS.language.max) {
    fieldErrors.language = `Language must be ${FIELD_LIMITS.language.max} characters or fewer.`;
  }

  const creativeDirection = sanitizeText(input.creativeDirection);
  if (creativeDirection.length > FIELD_LIMITS.creativeDirection.max) {
    fieldErrors.creativeDirection = `Creative direction must be ${FIELD_LIMITS.creativeDirection.max} characters or fewer.`;
  }

  if (Array.isArray(input.keywords)) {
    const joinedLength = input.keywords.map((k) => sanitizeText(k)).join(', ').length;
    if (
      input.keywords.length > FIELD_LIMITS.keywordsCount.max ||
      joinedLength > FIELD_LIMITS.keywordsRaw.max
    ) {
      fieldErrors.keywords = `Keywords must be at most ${FIELD_LIMITS.keywordsCount.max} items (${FIELD_LIMITS.keywordsRaw.max} chars).`;
    }
  } else {
    const keywordsRaw = sanitizeText(input.keywords);
    if (keywordsRaw.length > FIELD_LIMITS.keywordsRaw.max) {
      fieldErrors.keywords = `Keywords must be ${FIELD_LIMITS.keywordsRaw.max} characters or fewer.`;
    }
  }

  const callToAction = sanitizeText(input.callToAction);
  if (callToAction.length > FIELD_LIMITS.callToAction.max) {
    fieldErrors.callToAction = `Call to action must be ${FIELD_LIMITS.callToAction.max} characters or fewer.`;
  }

  const valid = Object.keys(fieldErrors).length === 0;

  return {
    valid,
    fieldErrors,
    brief: valid
      ? {
          releaseType,
          title,
          genre: resolvedGenre,
          mood,
          targetAudience,
          creator: creator || null,
          releaseContext: releaseContext || null,
          language: language || null,
          creativeDirection: creativeDirection || null,
          keywords: parseKeywords(input.keywords),
          callToAction: callToAction || null,
        }
      : null,
  };
}

export function normalizeHashtag(tag) {
  const raw = sanitizeText(tag).replace(/^#+/, '').replace(/\s+/g, '');
  const alphanumeric = raw.replace(/[^\p{L}\p{N}_]/gu, '');
  if (!alphanumeric) {
    return '';
  }
  return `#${alphanumeric}`;
}

function validateTitleSuggestionsList(rawList) {
  if (!Array.isArray(rawList)) {
    return { valid: false, reason: 'titleSuggestions must be an array.' };
  }

  const seenTitles = new Set();
  const titleSuggestions = [];
  for (const item of rawList) {
    const cleaned = sanitizeText(item);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (!seenTitles.has(key)) {
      seenTitles.add(key);
      titleSuggestions.push(cleaned);
    }
  }

  if (titleSuggestions.length !== 5) {
    return {
      valid: false,
      reason: `Expected 5 distinct title suggestions, received ${titleSuggestions.length}.`,
    };
  }

  return { valid: true, titleSuggestions };
}

function validateHashtagList(rawTags) {
  if (!Array.isArray(rawTags)) {
    return { valid: false, reason: 'hashtags must be an array.' };
  }

  const seenTags = new Set();
  const hashtags = [];
  for (const rawTag of rawTags) {
    const normalized = normalizeHashtag(rawTag);
    if (!normalized) continue;
    const key = normalized.toLowerCase();
    if (!seenTags.has(key)) {
      seenTags.add(key);
      hashtags.push(normalized);
    }
    if (hashtags.length >= 12) {
      break;
    }
  }

  if (hashtags.length < 3) {
    return { valid: false, reason: 'At least 3 valid hashtags are required.' };
  }

  return { valid: true, hashtags };
}

function normalizeTitleDetails(rawDetails) {
  if (!Array.isArray(rawDetails) || rawDetails.length !== 5) {
    return null;
  }
  return TITLE_STRATEGIES.map((defaultStrategy, idx) => {
    const item = rawDetails[idx];
    const strategy = sanitizeText(item?.strategy) || defaultStrategy;
    const rationale = sanitizeText(item?.rationale);
    return {
      strategy,
      rationale,
    };
  });
}

export function validateGeneratedContent(payload, section = 'all') {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { valid: false, reason: 'AI response payload must be a JSON object.' };
  }

  if (section === 'titles') {
    const titlesCheck = validateTitleSuggestionsList(payload.titleSuggestions);
    if (!titlesCheck.valid) return titlesCheck;

    const recommendedTitle = sanitizeText(payload.recommendedTitle);
    const recommendationReason = sanitizeText(payload.recommendationReason);
    if (!recommendedTitle || !recommendationReason) {
      return { valid: false, reason: 'recommendedTitle and recommendationReason are required.' };
    }

    const titleDetails = normalizeTitleDetails(payload.titleDetails);

    return {
      valid: true,
      data: {
        titleSuggestions: titlesCheck.titleSuggestions,
        ...(titleDetails ? { titleDetails } : {}),
        recommendedTitle,
        recommendationReason,
      },
    };
  }

  if (section === 'description') {
    const description = sanitizeMultilineText(payload.description);
    if (!description) {
      return { valid: false, reason: 'description is required.' };
    }
    return { valid: true, data: { description } };
  }

  if (section === 'hashtags') {
    const tagsCheck = validateHashtagList(payload.hashtags);
    if (!tagsCheck.valid) return tagsCheck;
    return { valid: true, data: { hashtags: tagsCheck.hashtags } };
  }

  const titlesCheck = validateTitleSuggestionsList(payload.titleSuggestions);
  if (!titlesCheck.valid) return titlesCheck;

  const recommendedTitle = sanitizeText(payload.recommendedTitle);
  if (!recommendedTitle) {
    return { valid: false, reason: 'recommendedTitle is required.' };
  }

  const recommendationReason = sanitizeText(payload.recommendationReason);
  if (!recommendationReason) {
    return { valid: false, reason: 'recommendationReason is required.' };
  }

  const creativeDirectionSummary = sanitizeText(payload.creativeDirectionSummary);
  if (!creativeDirectionSummary) {
    return { valid: false, reason: 'creativeDirectionSummary is required.' };
  }

  const description = sanitizeMultilineText(payload.description);
  if (!description) {
    return { valid: false, reason: 'description is required.' };
  }

  const tagsCheck = validateHashtagList(payload.hashtags);
  if (!tagsCheck.valid) return tagsCheck;

  const titleDetails = normalizeTitleDetails(payload.titleDetails);

  return {
    valid: true,
    data: {
      titleSuggestions: titlesCheck.titleSuggestions,
      ...(titleDetails ? { titleDetails } : {}),
      recommendedTitle,
      recommendationReason,
      creativeDirectionSummary,
      description,
      hashtags: tagsCheck.hashtags,
    },
  };
}
