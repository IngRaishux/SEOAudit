import type { Language, translations } from '@/lib/i18n/ui';

export type AgencyTexts = (typeof translations)[Language]['agencies'];
