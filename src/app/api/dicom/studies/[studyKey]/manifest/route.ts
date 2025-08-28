/**
 * DICOM Study Manifest API 엔드포인트
 * GET /api/dicom/studies/{studyKey}/manifest
 */

import { NextRequest, NextResponse } from 'next/server';
import { DicomManifest, DicomApiResponse } from '@/types/dicom.types';

// Backend API base URL (optional). If present, this route will proxy to backend.
const BACKEND_API_BASE = process.env.BACKEND_API_BASE;

// Mock DICOM 데이터 (실제 환경에서는 DICOM 서버나 데이터베이스에서 가져옴)
const mockDicomData: Record<string, DicomManifest> = {
  'study-001': {
    study: {
      studyKey: 'study-001',
      studyInstanceUID: '1.2.826.0.1.3680043.8.498.12345678901234567890',
      patientID: 'PATIENT-001',
      patientName: '홍길동^Hong^Gildong',
      studyDate: '20240115',
      studyTime: '143000',
      studyDescription: 'CHEST CT WITH CONTRAST',
      modality: 'CT',
      numberOfSeries: 2,
      numberOfInstances: 120
    },
    series: [
      {
        seriesKey: 'series-001-001',
        seriesInstanceUID: '1.2.826.0.1.3680043.8.498.12345678901234567891',
        seriesNumber: 1,
        seriesDescription: 'CHEST CT AXIAL',
        modality: 'CT',
        numberOfInstances: 60,
        bodyPartExamined: 'CHEST',
        viewPosition: 'AXIAL'
      },
      {
        seriesKey: 'series-001-002',
        seriesInstanceUID: '1.2.826.0.1.3680043.8.498.12345678901234567892',
        seriesNumber: 2,
        seriesDescription: 'CHEST CT CORONAL',
        modality: 'CT',
        numberOfInstances: 60,
        bodyPartExamined: 'CHEST',
        viewPosition: 'CORONAL'
      }
    ],
    instances: {
      'series-001-001': Array.from({ length: 60 }, (_, i) => ({
        instanceKey: `instance-001-001-${String(i + 1).padStart(3, '0')}`,
        sopInstanceUID: `1.2.826.0.1.3680043.8.498.${Date.now()}${i}`,
        instanceNumber: i + 1,
        imagePosition: [0, 0, i * 5],
        imageOrientation: [1, 0, 0, 0, 1, 0],
        pixelSpacing: [0.625, 0.625],
        sliceThickness: 5.0,
        sliceLocation: i * 5,
        windowCenter: 40,
        windowWidth: 400,
        rescaleIntercept: -1024,
        rescaleSlope: 1,
        bitsAllocated: 16,
        bitsStored: 12,
        highBit: 11,
        pixelRepresentation: 1,
        photometricInterpretation: 'MONOCHROME2',
        rows: 512,
        columns: 512,
        imageURL: `/api/dicom/instances/instance-001-001-${String(i + 1).padStart(3, '0')}/image`
      })),
      'series-001-002': Array.from({ length: 60 }, (_, i) => ({
        instanceKey: `instance-001-002-${String(i + 1).padStart(3, '0')}`,
        sopInstanceUID: `1.2.826.0.1.3680043.8.498.${Date.now()}${i + 100}`,
        instanceNumber: i + 1,
        imagePosition: [0, i * 5, 0],
        imageOrientation: [1, 0, 0, 0, 0, -1],
        pixelSpacing: [0.625, 0.625],
        sliceThickness: 5.0,
        sliceLocation: i * 5,
        windowCenter: 40,
        windowWidth: 400,
        rescaleIntercept: -1024,
        rescaleSlope: 1,
        bitsAllocated: 16,
        bitsStored: 12,
        highBit: 11,
        pixelRepresentation: 1,
        photometricInterpretation: 'MONOCHROME2',
        rows: 512,
        columns: 512,
        imageURL: `/api/dicom/instances/instance-001-002-${String(i + 1).padStart(3, '0')}/image`
      }))
    }
  },
  'study-002': {
    study: {
      studyKey: 'study-002',
      studyInstanceUID: '1.2.826.0.1.3680043.8.498.22345678901234567890',
      patientID: 'PATIENT-002',
      patientName: '김영희^Kim^Younghee',
      studyDate: '20240116',
      studyTime: '101500',
      studyDescription: 'BRAIN MRI',
      modality: 'MR',
      numberOfSeries: 3,
      numberOfInstances: 180
    },
    series: [
      {
        seriesKey: 'series-002-001',
        seriesInstanceUID: '1.2.826.0.1.3680043.8.498.22345678901234567891',
        seriesNumber: 1,
        seriesDescription: 'T1 WEIGHTED AXIAL',
        modality: 'MR',
        numberOfInstances: 60,
        bodyPartExamined: 'BRAIN',
        viewPosition: 'AXIAL'
      },
      {
        seriesKey: 'series-002-002',
        seriesInstanceUID: '1.2.826.0.1.3680043.8.498.22345678901234567892',
        seriesNumber: 2,
        seriesDescription: 'T2 WEIGHTED AXIAL',
        modality: 'MR',
        numberOfInstances: 60,
        bodyPartExamined: 'BRAIN',
        viewPosition: 'AXIAL'
      },
      {
        seriesKey: 'series-002-003',
        seriesInstanceUID: '1.2.826.0.1.3680043.8.498.22345678901234567893',
        seriesNumber: 3,
        seriesDescription: 'FLAIR AXIAL',
        modality: 'MR',
        numberOfInstances: 60,
        bodyPartExamined: 'BRAIN',
        viewPosition: 'AXIAL'
      }
    ],
    instances: {
      'series-002-001': Array.from({ length: 60 }, (_, i) => ({
        instanceKey: `instance-002-001-${String(i + 1).padStart(3, '0')}`,
        sopInstanceUID: `1.2.826.0.1.3680043.8.498.${Date.now()}${i + 200}`,
        instanceNumber: i + 1,
        imagePosition: [0, 0, i * 3],
        imageOrientation: [1, 0, 0, 0, 1, 0],
        pixelSpacing: [0.5, 0.5],
        sliceThickness: 3.0,
        sliceLocation: i * 3,
        windowCenter: 600,
        windowWidth: 1200,
        rescaleIntercept: 0,
        rescaleSlope: 1,
        bitsAllocated: 16,
        bitsStored: 16,
        highBit: 15,
        pixelRepresentation: 0,
        photometricInterpretation: 'MONOCHROME2',
        rows: 256,
        columns: 256,
        imageURL: `/api/dicom/instances/instance-002-001-${String(i + 1).padStart(3, '0')}/image`
      })),
      'series-002-002': Array.from({ length: 60 }, (_, i) => ({
        instanceKey: `instance-002-002-${String(i + 1).padStart(3, '0')}`,
        sopInstanceUID: `1.2.826.0.1.3680043.8.498.${Date.now()}${i + 300}`,
        instanceNumber: i + 1,
        imagePosition: [0, 0, i * 3],
        imageOrientation: [1, 0, 0, 0, 1, 0],
        pixelSpacing: [0.5, 0.5],
        sliceThickness: 3.0,
        sliceLocation: i * 3,
        windowCenter: 800,
        windowWidth: 1600,
        rescaleIntercept: 0,
        rescaleSlope: 1,
        bitsAllocated: 16,
        bitsStored: 16,
        highBit: 15,
        pixelRepresentation: 0,
        photometricInterpretation: 'MONOCHROME2',
        rows: 256,
        columns: 256,
        imageURL: `/api/dicom/instances/instance-002-002-${String(i + 1).padStart(3, '0')}/image`
      })),
      'series-002-003': Array.from({ length: 60 }, (_, i) => ({
        instanceKey: `instance-002-003-${String(i + 1).padStart(3, '0')}`,
        sopInstanceUID: `1.2.826.0.1.3680043.8.498.${Date.now()}${i + 400}`,
        instanceNumber: i + 1,
        imagePosition: [0, 0, i * 3],
        imageOrientation: [1, 0, 0, 0, 1, 0],
        pixelSpacing: [0.5, 0.5],
        sliceThickness: 3.0,
        sliceLocation: i * 3,
        windowCenter: 400,
        windowWidth: 800,
        rescaleIntercept: 0,
        rescaleSlope: 1,
        bitsAllocated: 16,
        bitsStored: 16,
        highBit: 15,
        pixelRepresentation: 0,
        photometricInterpretation: 'MONOCHROME2',
        rows: 256,
        columns: 256,
        imageURL: `/api/dicom/instances/instance-002-003-${String(i + 1).padStart(3, '0')}/image`
      }))
    }
  }
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ studyKey: string }> }
) {
  try {
    const { studyKey } = await params;

    // studyKey 유효성 검사
    if (!studyKey || typeof studyKey !== 'string') {
      const errorResponse: DicomApiResponse<null> = {
        success: false,
        error: 'INVALID_STUDY_KEY',
        message: 'studyKey가 제공되지 않았거나 유효하지 않습니다.'
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    // If backend base URL is configured, proxy the request
    if (BACKEND_API_BASE) {
      const backendUrl = `${BACKEND_API_BASE}/api/dicom/studies/${encodeURIComponent(studyKey)}/manifest`;
      try {
        const backendResp = await fetch(backendUrl, {
          // Explicit no-store to always get fresh data in dev
          cache: 'no-store',
          headers: {
            Accept: 'application/json',
          },
        });

        const bodyText = await backendResp.text();
        // Pass-through response (status/content-type)
        return new NextResponse(bodyText, {
          status: backendResp.status,
          headers: {
            'Content-Type': backendResp.headers.get('content-type') ?? 'application/json',
            'Cache-Control': 'no-store',
          },
        });
      } catch (proxyError) {
        console.warn('[Proxy fallback] Backend 요청 실패, Mock 데이터 사용:', proxyError);
        // Falls through to mock below
      }
    }

    // Mock 데이터에서 해당 Study 조회
    const manifest = mockDicomData[studyKey];

    if (!manifest) {
      const errorResponse: DicomApiResponse<null> = {
        success: false,
        error: 'STUDY_NOT_FOUND',
        message: `studyKey '${studyKey}'에 해당하는 Study를 찾을 수 없습니다.`
      };
      return NextResponse.json(errorResponse, { status: 404 });
    }

    // 성공 응답
    const successResponse: DicomApiResponse<DicomManifest> = {
      success: true,
      data: manifest,
      message: 'DICOM manifest를 성공적으로 조회했습니다.'
    };

    return NextResponse.json(successResponse, {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=300' // 5분 캐시
      }
    });

  } catch (error) {
    console.error('DICOM manifest API 오류:', error);
    
    const errorResponse: DicomApiResponse<null> = {
      success: false,
      error: 'INTERNAL_SERVER_ERROR',
      message: '서버 내부 오류가 발생했습니다.'
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}

// OPTIONS 메서드 처리 (CORS)
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
