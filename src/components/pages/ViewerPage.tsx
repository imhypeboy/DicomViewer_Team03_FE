/**
 * DICOM 뷰어 페이지 컴포넌트
 */

'use client';

import React, { useState, useEffect } from 'react';
import { useNavigation } from '@/contexts/AppContext';
import { useDicomStudy, useDicomLoadingState } from '@/hooks/useDicomData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { DicomSeries } from '@/types/dicom.types';
import { ArrowLeft, Download, ZoomIn, ZoomOut, RotateCw, Eye } from 'lucide-react';
import { CornerstoneViewport } from '@/components/viewer/CornerstoneViewport';

interface ViewerPageProps {
  studyKey?: string;
}

export function ViewerPage({ studyKey }: ViewerPageProps) {
  const { navigateTo } = useNavigation();
  const { manifest, isLoading, error, progress, reload } = useDicomStudy(studyKey || null);
  const loadingState = useDicomLoadingState();
  
  const [selectedSeries, setSelectedSeries] = useState<DicomSeries | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [viewerSettings, setViewerSettings] = useState({
    zoom: 1,
    windowCenter: 40,
    windowWidth: 400,
    invert: false,
    annotations: true
  });

  // Series 선택 시 첫 번째 이미지로 이동
  useEffect(() => {
    if (selectedSeries) {
      setCurrentImageIndex(0);
    }
  }, [selectedSeries]);

  // Study 로드 시 첫 번째 Series 자동 선택
  useEffect(() => {
    if (manifest && manifest.series.length > 0 && !selectedSeries) {
      setSelectedSeries(manifest.series[0]);
    }
  }, [manifest, selectedSeries]);

  const handleSeriesSelect = (series: DicomSeries) => {
    setSelectedSeries(series);
  };

  const handleImageNavigation = (direction: 'prev' | 'next') => {
    if (!selectedSeries || !manifest) return;

    const instances = manifest.instances[selectedSeries.seriesKey];
    if (!instances) return;

    if (direction === 'prev' && currentImageIndex > 0) {
      setCurrentImageIndex(currentImageIndex - 1);
    } else if (direction === 'next' && currentImageIndex < instances.length - 1) {
      setCurrentImageIndex(currentImageIndex + 1);
    }
  };

  const handleZoom = (direction: 'in' | 'out') => {
    setViewerSettings(prev => ({
      ...prev,
      zoom: direction === 'in' 
        ? Math.min(prev.zoom * 1.2, 5) 
        : Math.max(prev.zoom / 1.2, 0.1)
    }));
  };

  const handleWindowLevel = (windowCenter: number, windowWidth: number) => {
    setViewerSettings(prev => ({
      ...prev,
      windowCenter,
      windowWidth
    }));
  };

  if (!studyKey) {
    return (
      <div className="h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-300 mb-4">DICOM 뷰어</h2>
          <p className="text-gray-500 mb-6">Study가 선택되지 않았습니다.</p>
          <Button onClick={() => navigateTo('search')} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            검색으로 돌아가기
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-300 mb-4">DICOM 로딩 중...</h2>
          <div className="w-64 bg-gray-700 rounded-full h-2 mb-4">
            <div 
              className="bg-red-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-gray-500">{progress.toFixed(0)}% 완료</p>
          {loadingState.currentFile && (
            <p className="text-sm text-gray-600 mt-2">
              로딩 중: {loadingState.currentFile}
            </p>
          )}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-400 mb-4">로딩 오류</h2>
          <p className="text-gray-400 mb-6">{error}</p>
          <div className="space-x-4">
            <Button onClick={reload} variant="outline">
              다시 시도
            </Button>
            <Button onClick={() => navigateTo('search')} variant="ghost">
              <ArrowLeft className="w-4 h-4 mr-2" />
              돌아가기
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!manifest) {
    return (
      <div className="h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-300 mb-4">데이터 없음</h2>
          <p className="text-gray-500">DICOM 데이터를 찾을 수 없습니다.</p>
        </div>
      </div>
    );
  }

  const currentInstance = selectedSeries && manifest.instances[selectedSeries.seriesKey] 
    ? manifest.instances[selectedSeries.seriesKey][currentImageIndex]
    : null;

  return (
    <div className="h-screen bg-gray-900 flex flex-col">
      {/* 헤더 */}
      <div className="bg-gray-800 border-b border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button 
              onClick={() => navigateTo('search')} 
              variant="ghost" 
              size="sm"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              돌아가기
            </Button>
            <Separator orientation="vertical" className="h-6" />
            <div>
              <h1 className="text-lg font-semibold text-gray-100">
                {manifest.study.patientName}
              </h1>
              <p className="text-sm text-gray-400">
                {manifest.study.studyDescription} • {manifest.study.studyDate}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="outline">
              {manifest.study.modality}
            </Badge>
            <Badge variant="secondary">
              {manifest.study.numberOfSeries} Series
            </Badge>
            <Badge variant="secondary">
              {manifest.study.numberOfInstances} Images
            </Badge>
          </div>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* 사이드바 - Series 목록 */}
        <div className="w-80 bg-gray-850 border-r border-gray-700 overflow-y-auto">
          <div className="p-4">
            <h3 className="text-md font-semibold text-gray-200 mb-4">Series 목록</h3>
            <div className="space-y-2">
              {manifest.series.map((series) => (
                <Card 
                  key={series.seriesKey}
                  className={`cursor-pointer transition-all ${
                    selectedSeries?.seriesKey === series.seriesKey
                      ? 'border-red-500 bg-red-900/20'
                      : 'border-gray-600 hover:border-gray-500'
                  }`}
                  onClick={() => handleSeriesSelect(series)}
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm text-gray-200">
                      Series {series.seriesNumber}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-xs text-gray-400 mb-2">
                      {series.seriesDescription}
                    </p>
                    <div className="flex justify-between items-center">
                      <Badge variant="outline" className="text-xs">
                        {series.modality}
                      </Badge>
                      <span className="text-xs text-gray-500">
                        {series.numberOfInstances} images
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* 메인 뷰어 영역 */}
        <div className="flex-1 flex flex-col">
          {/* 뷰어 툴바 */}
          <div className="bg-gray-800 border-b border-gray-700 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm" onClick={() => handleZoom('out')}>
                  <ZoomOut className="w-4 h-4" />
                </Button>
                <span className="text-sm text-gray-400 min-w-16 text-center">
                  {(viewerSettings.zoom * 100).toFixed(0)}%
                </span>
                <Button variant="outline" size="sm" onClick={() => handleZoom('in')}>
                  <ZoomIn className="w-4 h-4" />
                </Button>
                <Separator orientation="vertical" className="h-6" />
                <Button variant="outline" size="sm">
                  <RotateCw className="w-4 h-4" />
                </Button>
                <Button 
                  variant={viewerSettings.invert ? "default" : "outline"} 
                  size="sm"
                  onClick={() => setViewerSettings(prev => ({ ...prev, invert: !prev.invert }))}
                >
                  <Eye className="w-4 h-4" />
                </Button>
              </div>
              
              {selectedSeries && currentInstance && (
                <div className="flex items-center space-x-4">
                  <div className="text-sm text-gray-400">
                    이미지 {currentImageIndex + 1} / {manifest.instances[selectedSeries.seriesKey]?.length || 0}
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      disabled={currentImageIndex === 0}
                      onClick={() => handleImageNavigation('prev')}
                    >
                      이전
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      disabled={!selectedSeries || currentImageIndex >= (manifest.instances[selectedSeries.seriesKey]?.length || 0) - 1}
                      onClick={() => handleImageNavigation('next')}
                    >
                      다음
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 이미지 표시 영역 */}
          <div className="flex-1 bg-black relative overflow-hidden">
            {selectedSeries && currentInstance ? (
              <div className="w-full h-full flex items-center justify-center">
                <div 
                  className="bg-gray-800 border border-gray-600 rounded"
                  style={{
                    transform: `scale(${viewerSettings.zoom})`,
                    filter: viewerSettings.invert ? 'invert(1)' : 'none'
                  }}
                >
                  {/* Cornerstone 뷰포트: 실제 DICOM 표시 */}
                  {(() => {
                    // imageId 생성 우선순위: instance.imageId > wadoUri > filePath > demo
                    let imageId: string | null = null;
                    if (currentInstance.imageId) {
                      imageId = currentInstance.imageId; // 사전 조합된 imageId
                    } else if (
                      // 백엔드 명칭 변동 대응: wadoUri | wadoURL | wadorsUri | wadouri
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      (currentInstance as any).wadoUri ||
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      (currentInstance as any).wadoURL ||
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      (currentInstance as any).wadorsUri ||
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      (currentInstance as any).wadouri
                    ) {
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      const rawUrl: string = (currentInstance as any).wadoUri || (currentInstance as any).wadoURL || (currentInstance as any).wadorsUri || (currentInstance as any).wadouri;
                      const scheme = rawUrl.includes('/frames/') ? 'wadors' : 'wadouri';
                      imageId = `${scheme}:${rawUrl}`;
                    } else if (currentInstance.filePath) {
                      const encoded = encodeURIComponent(currentInstance.filePath);
                      imageId = `wadouri:/api/dicom/files?path=${encoded}`;
                    } else if ((currentInstance as any).fileUrl || (currentInstance as any).url) {
                      // 백엔드가 fileUrl(상대경로) 혹은 url(절대/상대)을 제공하는 경우
                      // wadouri는 CORS를 피하기 위해 프런트 프록시(/api/dicom/file-proxy)로 우선 우회
                      const raw: string = (currentInstance as any).fileUrl || (currentInstance as any).url;
                      const encoded = encodeURIComponent(raw);
                      const proxyUrl = `/api/dicom/file-proxy?path=${encoded}`;
                      imageId = `wadouri:${proxyUrl}`;
                    } else {
                      // 환경변수로 제공된 DICOMweb 베이스가 있으면 UID로 wado-rs 경로 생성
                      // 1) 프론트 프록시 우선 (/api/dicomweb)
                      // 2) 환경변수 직접 호출 (NEXT_PUBLIC_DICOMWEB_BASE)
                      const proxyBase = '/api/dicomweb';
                      const base = process.env.NEXT_PUBLIC_DICOMWEB_BASE;
                      const path = process.env.NEXT_PUBLIC_DICOMWEB_PATH ?? '/dicomweb';
                      const studyUID = manifest.study.studyInstanceUID;
                      const seriesUID = selectedSeries?.seriesInstanceUID;
                      const sopUID = currentInstance.sopInstanceUID;
                      if (studyUID && seriesUID && sopUID) {
                        // 프록시 경로 먼저 사용
                        const proxyUrl = `${proxyBase}/studies/${encodeURIComponent(studyUID)}/series/${encodeURIComponent(seriesUID)}/instances/${encodeURIComponent(sopUID)}/frames/1`;
                        imageId = `wadors:${proxyUrl}`;
                        // 환경변수가 존재하면 직접 경로도 시도할 수 있게 선택적으로 교체 (주석 해제 시 사용)
                        if (base) {
                          const directUrl = `${base}${path}/studies/${encodeURIComponent(studyUID)}/series/${encodeURIComponent(seriesUID)}/instances/${encodeURIComponent(sopUID)}/frames/1`;
                          // imageId = `wadors:${directUrl}`;
                        }
                      } else {
                        // 디버깅 로그: 왜 경로를 만들지 못했는지 표시
                        // eslint-disable-next-line no-console
                        console.warn('[DICOM] 경로 생성 실패', {
                          base,
                          path,
                          studyUID,
                          seriesUID,
                          sopUID,
                        });
                      }
                    }

                    if (imageId) {
                      return <CornerstoneViewport imageIds={[imageId]} />;
                    }

                    // 폴백: 데모 이미지
                    return (
                      <div className="w-64 h-64 bg-gray-700 flex items-center justify-center text-gray-400">
                        <div className="text-center">
                          <div className="text-6xl mb-2">🏥</div>
                          <div className="text-sm">DICOM 경로가 없습니다</div>
                          <div className="text-xs mt-1">Instance {currentInstance.instanceNumber}</div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
                
                {/* 이미지 정보 오버레이 */}
                {viewerSettings.annotations && (
                  <>
                    <div className="absolute top-4 left-4 text-white text-sm bg-black/50 rounded p-2">
                      <div>환자: {manifest.study.patientName}</div>
                      <div>Study: {manifest.study.studyDescription}</div>
                      <div>Series: {selectedSeries.seriesDescription}</div>
                    </div>
                    <div className="absolute top-4 right-4 text-white text-sm bg-black/50 rounded p-2">
                      <div>W/L: {viewerSettings.windowWidth}/{viewerSettings.windowCenter}</div>
                      <div>Zoom: {(viewerSettings.zoom * 100).toFixed(0)}%</div>
                      <div>Slice: {currentInstance.sliceLocation?.toFixed(1)}mm</div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-500">
                Series를 선택해주세요
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
