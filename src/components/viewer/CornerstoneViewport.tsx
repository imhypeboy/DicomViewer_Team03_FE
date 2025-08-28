'use client';

import React, { useEffect, useRef } from 'react';
import { getCornerstone } from '@/lib/cornerstone/setup';

interface Props {
  imageIds: string[];
}

export const CornerstoneViewport: React.FC<Props> = ({ imageIds }) => {
  const elementRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!elementRef.current || imageIds.length === 0) return;

    let cornerstone: any;
    const element = elementRef.current;

    let destroyed = false;

    async function display() {
      try {
        cornerstone = await getCornerstone();
        // 보수적으로 매 호출 시 WADO 로더의 external을 보장
        try {
          const loaderMod = await import('cornerstone-wado-image-loader');
          const wado: any = (loaderMod as any).default ?? (loaderMod as any);
          if (wado?.external) {
            wado.external.cornerstone = cornerstone;
            // dicomParser는 setup 단계에서 주입되었으나 여기서도 재보장
            const dp = await import('dicom-parser');
            wado.external.dicomParser = (dp as any).default ?? dp;
          }
        } catch {}
        cornerstone.enable(element);
        const image = await cornerstone.loadImage(imageIds[0]);
        if (destroyed) return;
        cornerstone.displayImage(element, image);
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error('Cornerstone loadImage error:', e);
      }
    }

    display();

    return () => {
      destroyed = true;
      try {
        cornerstone?.disable?.(element);
      } catch {}
    };
  }, [imageIds]);

  return (
    <div
      ref={elementRef}
      className="w-[512px] h-[512px] bg-black"
    />
  );
};


