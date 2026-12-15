export function formatSessionTimestamp(isoString, nowMs = Date.now()) {
  if (!isoString) {
    return '';
  }

  const parsedMs = Date.parse(isoString);
  if (!Number.isFinite(parsedMs)) {
    return '';
  }

  const diffSec = Math.max(0, Math.floor((nowMs - parsedMs) / 1000));
  if (diffSec < 60) {
    return 'Just now';
  }

  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return `${diffMin}m ago`;
  }

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(parsedMs));
}

export function formatFullDateTime(isoString) {
  const parsedMs = Date.parse(isoString);
  if (!Number.isFinite(parsedMs)) {
    return '';
  }
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(parsedMs));
}
