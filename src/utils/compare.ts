export type TranslationValue =
  | string
  | number
  | boolean
  | null
  | TranslationValue[]
  | TranslationObject;

export type TranslationObject = {
  [key: string]: TranslationValue;
};

export function isPlainObject(value: unknown): value is TranslationObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function collectLeafPaths(obj: TranslationObject, prefix: string[]): string[] {
  const keys = Object.keys(obj);

  if (keys.length === 0) {
    return prefix.length > 0 ? [prefix.join('.')] : [];
  }

  const paths: string[] = [];

  for (const key of keys) {
    const value = obj[key];
    const path = [...prefix, key];

    if (isPlainObject(value)) {
      paths.push(...collectLeafPaths(value, path));
    } else {
      paths.push(path.join('.'));
    }
  }

  return paths;
}

function collectMissingKeys(
  source: TranslationObject,
  target: TranslationObject,
  prefix: string[] = [],
): string[] {
  const missingKeys: string[] = [];

  for (const [key, sourceValue] of Object.entries(source)) {
    const path = [...prefix, key];
    const hasTarget = Object.hasOwn(target, key);
    const targetValue = hasTarget ? target[key] : undefined;

    if (isPlainObject(sourceValue)) {
      if (Object.keys(sourceValue).length === 0) {
        if (!hasTarget || !isPlainObject(targetValue)) {
          missingKeys.push(path.join('.'));
        }
      } else if (isPlainObject(targetValue)) {
        missingKeys.push(...collectMissingKeys(sourceValue, targetValue, path));
      } else {
        missingKeys.push(...collectLeafPaths(sourceValue, path));
      }
    } else if (!hasTarget || isPlainObject(targetValue)) {
      missingKeys.push(path.join('.'));
    }
  }

  return missingKeys;
}

export function compareTranslations(leftData: TranslationObject, rightData: TranslationObject) {
  return {
    extraKeys: collectMissingKeys(rightData, leftData),
    missingKeys: collectMissingKeys(leftData, rightData),
  };
}

export function buildNewSource(
  leftData: TranslationObject,
  rightData: TranslationObject,
): TranslationObject {
  const newSource: TranslationObject = {};

  for (const [key, leftValue] of Object.entries(leftData)) {
    const hasRight = Object.hasOwn(rightData, key);
    const rightValue = hasRight ? rightData[key] : undefined;

    if (isPlainObject(leftValue)) {
      newSource[key] = buildNewSource(leftValue, isPlainObject(rightValue) ? rightValue : {});
    } else if (
      hasRight &&
      !isPlainObject(rightValue) &&
      rightValue !== '' &&
      rightValue !== null &&
      rightValue !== undefined
    ) {
      newSource[key] = rightValue;
    } else {
      newSource[key] = '<missing>';
    }
  }

  return newSource;
}
