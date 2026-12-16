'use client';

import { useCallback } from 'react';
import { VideoPlayer } from '@/components/player';
import { recordProgressAction } from '@/lib/actions/library';

export function WatchExperience({
  contentId,
  src,
  poster,
  title,
  captions,
  startAt = 0,
  canRecord,
}: {
  contentId: string;
  src: string;
  poster?: string | null;
  title: string;
  captions?: Array<{ src: string; srcLang: string; label: string }>;
  startAt?: number;
  canRecord: boolean;
}) {
  const onProgress = useCallback(
    (seconds: number) => {
      if (!canRecord) return;
      void recordProgressAction(contentId, seconds).catch(() => undefined);
    },
    [contentId, canRecord],
  );

  const onEnded = useCallback(() => {
    if (!canRecord) return;
    void recordProgressAction(contentId, 0, true).catch(() => undefined);
  }, [contentId, canRecord]);

  return (
    <VideoPlayer
      src={src}
      poster={poster}
      title={title}
      captions={captions}
      startAt={startAt}
      onProgress={onProgress}
      onEnded={onEnded}
    />
  );
}
