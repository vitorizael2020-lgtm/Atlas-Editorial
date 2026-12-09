export const SITE_TIME_ZONE = "Europe/Madrid";

const dateOnlyPattern = /^\d{4}-\d{2}-\d{2}$/;

export function hasExplicitTime(value: string) {
  return value.includes("T");
}

export function parseArticleDate(value: string) {
  if (dateOnlyPattern.test(value)) {
    return new Date(`${value}T12:00:00Z`);
  }
  return new Date(value);
}

export function formatArticleDate(value: string) {
  const date = parseArticleDate(value);
  if (Number.isNaN(date.getTime())) return value;

  const options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: SITE_TIME_ZONE,
  };

  if (hasExplicitTime(value)) {
    return new Intl.DateTimeFormat("es-ES", {
      ...options,
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short",
    }).format(date);
  }

  return new Intl.DateTimeFormat("es-ES", options).format(date);
}

export function structuredArticleDate(value: string) {
  const date = parseArticleDate(value);
  if (Number.isNaN(date.getTime())) return value;
  return hasExplicitTime(value) ? date.toISOString() : value;
}

export function rssDate(value: string) {
  const date = parseArticleDate(value);
  return Number.isNaN(date.getTime()) ? new Date().toUTCString() : date.toUTCString();
}
