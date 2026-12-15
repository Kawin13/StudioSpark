export function buildSafeFilename(releaseTitle, extension = 'md') {
  const cleanExt = String(extension || 'md')
    .replace(/^\.+/, '')
    .toLowerCase();
  const safeExt = cleanExt === 'txt' ? 'txt' : 'md';

  const slug = String(releaseTitle || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);

  const base = slug || 'studiospark-release';
  return `${base}-youtube-package.${safeExt}`;
}

export function formatReleaseMarkdown({
  brief,
  result,
  selectedTitleIndex = 0,
  timestamp = null,
}) {
  const selectedTitle = String(
    result.titleSuggestions?.[selectedTitleIndex] ?? ''
  ).trim();
  const releaseLabel = brief?.releaseType === 'film' ? 'Film' : 'Music';
  const tagsLine = (result.hashtags || []).join(' ');

  const lines = [
    `# ${brief?.title || selectedTitle || 'StudioSpark Release Package'}`,
    '',
    `- **Release Type:** ${releaseLabel}`,
    brief?.genre ? `- **Category:** ${brief.genre}` : null,
    brief?.mood ? `- **Mood:** ${brief.mood}` : null,
    brief?.targetAudience ? `- **Target Audience:** ${brief.targetAudience}` : null,
    brief?.creator
      ? `- **${brief.releaseType === 'film' ? 'Director / Studio' : 'Artist / Label'}:** ${brief.creator}`
      : null,
    timestamp ? `- **Saved:** ${timestamp}` : null,
    '',
    '## Selected YouTube Title',
    '',
    selectedTitle,
    '',
    '## AI Recommended Title & Reasoning',
    '',
    `**${result.recommendedTitle}**`,
    '',
    result.recommendationReason,
    '',
    '## Creative Direction Summary',
    '',
    result.creativeDirectionSummary,
    '',
    '## All Title Options',
    '',
    ...result.titleSuggestions.map((t, idx) => `${idx + 1}. ${t}`),
    '',
    '## YouTube Description',
    '',
    result.description,
    '',
    '## Hashtags',
    '',
    tagsLine || '_None_',
    '',
  ].filter((line) => line !== null);

  return lines.join('\n');
}

export function formatReleasePlainText({
  brief,
  result,
  selectedTitleIndex = 0,
  timestamp = null,
}) {
  const selectedTitle = String(
    result.titleSuggestions?.[selectedTitleIndex] ?? ''
  ).trim();
  const releaseLabel = brief?.releaseType === 'film' ? 'Film' : 'Music';
  const tagsLine = (result.hashtags || []).join(' ');

  const sections = [
    `STUDIOSPARK YOUTUBE RELEASE PACKAGE`,
    `Title: ${brief?.title || selectedTitle}`,
    `Release Type: ${releaseLabel}${brief?.genre ? ` | ${brief.genre}` : ''}`,
    timestamp ? `Saved: ${timestamp}` : null,
    '',
    `SELECTED TITLE\n${selectedTitle}`,
    '',
    `AI RECOMMENDED TITLE\n${result.recommendedTitle}\n${result.recommendationReason}`,
    '',
    `CREATIVE DIRECTION\n${result.creativeDirectionSummary}`,
    '',
    `ALL TITLE OPTIONS\n${result.titleSuggestions.map((t, idx) => `${idx + 1}. ${t}`).join('\n')}`,
    '',
    `YOUTUBE DESCRIPTION\n${result.description}`,
    '',
    `HASHTAGS\n${tagsLine}`,
    '',
  ].filter((part) => part !== null);

  return sections.join('\n');
}

export function downloadTextFile({ filename, content, mimeType = 'text/plain;charset=utf-8' }) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
