export interface Preferences {
  locale: 'en' | 'zh' | 'auto';
  allowOfficePreviews: boolean;
  diagrams: boolean;
  slides: boolean;
  flowcharts: boolean;
  follow: boolean;
}

export function preferences(data: unknown): Preferences {
  const p = data && typeof data === 'object' ? data as Record<string, unknown> : {};
  const toggled = (key: string, value: boolean) => typeof p[key] === 'boolean' ? p[key] : value;
  return {
    locale: p.locale === 'en' || p.locale === 'zh' ? p.locale : 'auto',
    // Earlier versions enabled Office by default. Only the new explicit preference grants consent.
    allowOfficePreviews: p.allowOfficePreviews === true,
    diagrams: toggled('diagrams', true), slides: toggled('slides', true),
    flowcharts: toggled('flowcharts', true), follow: toggled('follow', true)
  };
}
