import { isPlainObject } from './compare.js';

import type { TranslationObject } from './compare.js';

export default function parse(str?: string): TranslationObject | null {
  if (!str) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(str);

    if (!isPlainObject(parsed)) {
      return null;
    }

    return parsed;
  } catch (error) {
    console.error(error);
    return null;
  }
}
