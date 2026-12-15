import { normalizeHashtag } from '../../shared/releaseContract.js';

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
