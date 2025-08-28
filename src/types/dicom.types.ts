/**
 * DICOM API 관련 타입 정의
 */

// DICOM Study 관련 타입
export interface DicomStudy {
  studyKey: string;
  studyInstanceUID: string;
  patientID: string;
  patientName: string;
  studyDate: string;
  studyTime: string;
  studyDescription: string;
  modality: string;
  numberOfSeries: number;
  numberOfInstances: number;
}

// DICOM Series 관련 타입
export interface DicomSeries {
  seriesKey: string;
  seriesInstanceUID: string;
  seriesNumber: number;
  seriesDescription: string;
  modality: string;
  numberOfInstances: number;
  bodyPartExamined?: string;
  viewPosition?: string;
}

// DICOM Instance (이미지) 관련 타입
export interface DicomInstance {
  instanceKey: string;
  sopInstanceUID: string;
  instanceNumber: number;
  imagePosition?: number[];
  imageOrientation?: number[];
  pixelSpacing?: number[];
  sliceThickness?: number;
  sliceLocation?: number;
  windowCenter?: number;
  windowWidth?: number;
  rescaleIntercept?: number;
  rescaleSlope?: number;
  bitsAllocated?: number;
  bitsStored?: number;
  highBit?: number;
  pixelRepresentation?: number;
  photometricInterpretation?: string;
  rows?: number;
  columns?: number;
  imageURL: string;
}

// DICOM Manifest (Study의 전체 구조)
export interface DicomManifest {
  study: DicomStudy;
  series: DicomSeries[];
  instances: {
    [seriesKey: string]: DicomInstance[];
  };
}

// API 응답 타입
export interface DicomApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// DICOM 로딩 상태
export interface DicomLoadingState {
  isLoading: boolean;
  progress: number;
  currentFile?: string;
  error?: string;
}

// DICOM 뷰어 설정
export interface DicomViewerSettings {
  windowCenter: number;
  windowWidth: number;
  zoom: number;
  pan: { x: number; y: number };
  rotation: number;
  invert: boolean;
  annotations: boolean;
  measurements: boolean;
}
