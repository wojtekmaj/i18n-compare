import { useMemo } from 'react';

import { wrapper } from './NewSource.module.css';

import TextSource from './Comparison/TextSource.js';

import { buildNewSource } from './utils/compare.js';
import parse from './utils/parse.js';

import type { TranslationObject } from './utils/compare.js';

function getNewSource({
  leftData,
  rightData,
}: {
  leftData?: TranslationObject | null;
  rightData?: TranslationObject | null;
}) {
  if (!leftData || !rightData) {
    return '';
  }

  return JSON.stringify(buildNewSource(leftData, rightData), null, 2);
}

type NewSourceProps = {
  left?: string;
  right?: string;
};

export default function NewSource({ left, right }: NewSourceProps) {
  const leftData = useMemo(() => parse(left), [left]);
  const rightData = useMemo(() => parse(right), [right]);

  const newSource = getNewSource({ leftData, rightData });

  return (
    <section className={wrapper}>
      <div>
        <h2>New source</h2>
        <p>You can use this new source file to base your further translation work on.</p>
      </div>
      <TextSource textSource={newSource} />
    </section>
  );
}
