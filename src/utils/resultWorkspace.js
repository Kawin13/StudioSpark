import {
  normalizeHashtag,
  TITLE_HARD_LIMIT,
  TITLE_SOFT_LIMIT,
} from '../../shared/releaseContract.js';

export const MAX_USER_HASHTAGS = 15;

export function findRecommendedTitleIndex(titleSuggestions = [], recommendedTitle = '') {
  if (!Array.isArray(titleSuggestions) || titleSuggestions.length === 0) {
    return 0;
  }
  const target = String(recommendedTitle || '').trim().toLowerCase();
  const idx = titleSuggestions.findIndex(
    (item) => String(item || '').trim().toLowerCase() === target
  );
  return idx >= 0 ? idx : 0;
}

export function resolveRecommendedTitleIndex(editedResult, baselineResult = null) {
  if (!editedResult || !Array.isArray(editedResult.titleSuggestions)) {
    return -1;
  }
  const target = String(editedResult.recommendedTitle || '').trim().toLowerCase();
  if (target) {
    const directIdx = editedResult.titleSuggestions.findIndex(
      (item) => String(item || '').trim().toLowerCase() === target
    );
    if (directIdx >= 0) {
      return directIdx;
    }
  }

  if (baselineResult && Array.isArray(baselineResult.titleSuggestions)) {
    const baseTarget = String(
      baselineResult.recommendedTitle || editedResult.recommendedTitle || ''
    )
      .trim()
      .toLowerCase();
    if (baseTarget) {
      return baselineResult.titleSuggestions.findIndex(
        (item) => String(item || '').trim().toLowerCase() === baseTarget
      );
    }
  }

  return -1;
}

export function updateTitleOption(result, index, nextValue) {
  if (!result || !Array.isArray(result.titleSuggestions)) {
    return result;
  }
  const nextTitles = result.titleSuggestions.map((item, idx) =>
    idx === index ? nextValue : item
  );
  return {
    ...result,
    titleSuggestions: nextTitles,
  };
}

export function updateDescriptionText(result, nextDescription) {
  if (!result) {
    return result;
  }
  return {
    ...result,
    description: nextDescription,
  };
}

export function addHashtagToResult(result, rawTag) {
  if (!result || !Array.isArray(result.hashtags)) {
    return { result, added: false, reason: 'invalid_state' };
  }

  const normalized = normalizeHashtag(rawTag);
  if (!normalized) {
    return { result, added: false, reason: 'empty' };
  }

  if (result.hashtags.length >= MAX_USER_HASHTAGS) {
    return { result, added: false, reason: 'limit_reached' };
  }

  const exists = result.hashtags.some(
    (tag) => tag.toLowerCase() === normalized.toLowerCase()
  );
  if (exists) {
    return { result, added: false, reason: 'duplicate', tag: normalized };
  }

  return {
    result: {
      ...result,
      hashtags: [...result.hashtags, normalized],
    },
    added: true,
    tag: normalized,
  };
}

export function removeHashtagFromResult(result, tagToRemove) {
  if (!result || !Array.isArray(result.hashtags)) {
    return result;
  }
  return {
    ...result,
    hashtags: result.hashtags.filter((tag) => tag !== tagToRemove),
  };
}

export function truncateAtWordBoundary(text, maxChars = 140) {
  const normalized = String(text || '').trim();
  if (!normalized || normalized.length <= maxChars) {
    return normalized;
  }
  const slice = normalized.slice(0, maxChars);
  const lastSpace = slice.lastIndexOf(' ');
  const cutoff = lastSpace > Math.floor(maxChars * 0.5) ? slice.slice(0, lastSpace) : slice;
  return `${cutoff.replace(/[.,;:!?-]+$/g, '').trimEnd()}…`;
}

export function mergeRegeneratedSection(existingResult, section, incomingData, currentSelectedIndex = 0) {
  if (section === 'all' || !existingResult) {
    return {
      result: incomingData,
      selectedTitleIndex: findRecommendedTitleIndex(
        incomingData.titleSuggestions,
        incomingData.recommendedTitle
      ),
    };
  }

  if (section === 'titles') {
    const nextResult = {
      ...existingResult,
      titleSuggestions: incomingData.titleSuggestions,
      recommendedTitle: incomingData.recommendedTitle,
      recommendationReason: incomingData.recommendationReason,
    };
    if (incomingData.titleDetails) {
      nextResult.titleDetails = incomingData.titleDetails;
    } else {
      delete nextResult.titleDetails;
    }
    return {
      result: nextResult,
      selectedTitleIndex: findRecommendedTitleIndex(
        incomingData.titleSuggestions,
        incomingData.recommendedTitle
      ),
    };
  }

  if (section === 'description') {
    return {
      result: {
        ...existingResult,
        description: incomingData.description,
      },
      selectedTitleIndex: currentSelectedIndex,
    };
  }

  if (section === 'hashtags') {
    return {
      result: {
        ...existingResult,
        hashtags: incomingData.hashtags,
      },
      selectedTitleIndex: currentSelectedIndex,
    };
  }

  return {
    result: existingResult,
    selectedTitleIndex: currentSelectedIndex,
  };
}

export function getSelectedTitle(result, selectedTitleIndex = 0) {
  if (!result || !Array.isArray(result.titleSuggestions)) {
    return '';
  }
  const value = result.titleSuggestions[selectedTitleIndex];
  return typeof value === 'string' ? value.trim() : '';
}

export function getTitleLengthStatus(title = '') {
  const count = String(title || '').length;
  const trimmedCount = String(title || '').trim().length;
  if (trimmedCount === 0) {
    return {
      count,
      tone: 'muted',
      isEmpty: true,
      isOverSoftLimit: false,
      isOverHardLimit: false,
      label: `${count} / ${TITLE_HARD_LIMIT} characters`,
      hint: '',
    };
  }
  if (count > TITLE_HARD_LIMIT) {
    return {
      count,
      tone: 'error',
      isEmpty: false,
      isOverSoftLimit: true,
      isOverHardLimit: true,
      label: `${count} / ${TITLE_HARD_LIMIT} characters`,
      hint: `Exceeds YouTube's ${TITLE_HARD_LIMIT}-character limit — shorten before exporting.`,
    };
  }
  if (count > TITLE_SOFT_LIMIT) {
    return {
      count,
      tone: 'warning',
      isEmpty: false,
      isOverSoftLimit: true,
      isOverHardLimit: false,
      label: `${count} / ${TITLE_HARD_LIMIT} characters`,
      hint: `Over ${TITLE_SOFT_LIMIT} characters — may truncate in Search results.`,
    };
  }
  return {
    count,
    tone: 'muted',
    isEmpty: false,
    isOverSoftLimit: false,
    isOverHardLimit: false,
    label: `${count} / ${TITLE_HARD_LIMIT} characters`,
    hint: '',
  };
}

export function getEditedSectionsSummary(baselineResult, currentResult) {
  if (!baselineResult || !currentResult) {
    return {
      titles: false,
      description: false,
      hashtags: false,
      hasAnyEdits: false,
      editedLabels: [],
    };
  }

  const baseTitles = Array.isArray(baselineResult.titleSuggestions)
    ? baselineResult.titleSuggestions
    : [];
  const currTitles = Array.isArray(currentResult.titleSuggestions)
    ? currentResult.titleSuggestions
    : [];
  const titlesEdited =
    baseTitles.length !== currTitles.length ||
    baseTitles.some((item, idx) => String(item || '') !== String(currTitles[idx] || ''));

  const descriptionEdited =
    String(baselineResult.description || '') !== String(currentResult.description || '');

  const baseTags = Array.isArray(baselineResult.hashtags) ? baselineResult.hashtags : [];
  const currTags = Array.isArray(currentResult.hashtags) ? currentResult.hashtags : [];
  const hashtagsEdited =
    baseTags.length !== currTags.length ||
    baseTags.some((tag, idx) => tag !== currTags[idx]);

  const editedLabels = [];
  if (titlesEdited) editedLabels.push('title suggestions');
  if (descriptionEdited) editedLabels.push('YouTube description');
  if (hashtagsEdited) editedLabels.push('hashtags');

  return {
    titles: titlesEdited,
    description: descriptionEdited,
    hashtags: hashtagsEdited,
    hasAnyEdits: editedLabels.length > 0,
    editedLabels,
  };
}

export function formatFullResultPackage(result, selectedTitleIndex = 0) {
  const preferredTitle = getSelectedTitle(result, selectedTitleIndex);

  return [
    `SELECTED TITLE\n${preferredTitle}`,
    `AI RECOMMENDED TITLE\n${result.recommendedTitle}\n${result.recommendationReason}`,
    `CREATIVE DIRECTION\n${result.creativeDirectionSummary}`,
    `ALL TITLE OPTIONS\n${result.titleSuggestions.map((t, i) => `${i + 1}. ${t}`).join('\n')}`,
    `YOUTUBE DESCRIPTION\n${result.description}`,
    `HASHTAGS\n${result.hashtags.join(' ')}`,
  ].join('\n\n');
}
