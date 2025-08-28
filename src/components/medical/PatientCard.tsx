/**
 * 환자 정보 카드 컴포넌트
 */

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Patient, ModalityType } from '@/types/medical.types';
import { Calendar, User, Hash, Camera } from 'lucide-react';

interface PatientCardProps {
  patient: Patient;
  onClick?: (patient: Patient) => void;
  isSelected?: boolean;
}

// 모달리티별 배지 변형 매핑
const modalityBadgeVariant = (modality: ModalityType) => {
  switch (modality) {
    case 'CT': return 'ct';
    case 'MRI': return 'mri';
    case 'X-Ray': return 'xray';
    case 'US': return 'us';
    default: return 'secondary';
  }
};

// 성별 표시 함수
const getGenderDisplay = (gender: 'M' | 'F') => {
  return gender === 'M' ? '남성' : '여성';
};

// 날짜 포맷팅 함수
const formatDate = (dateString: string) => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  } catch {
    return dateString;
  }
};

export const PatientCard: React.FC<PatientCardProps> = ({
  patient,
  onClick,
  isSelected = false,
}) => {
  const handleClick = () => {
    onClick?.(patient);
  };

  return (
    <Card
      className={`
        cursor-pointer transition-all duration-200 hover:bg-gray-700 hover:border-gray-500
        ${isSelected ? 'border-red-500 bg-gray-700' : 'border-gray-600'}
        hover:shadow-lg
      `}
      onClick={handleClick}
    >
      <CardContent className="p-4">
        {/* 환자 이름 및 주요 정보 */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="text-lg font-semibold text-gray-100 mb-1">
              {patient.name}
            </h3>
            <div className="flex items-center gap-4 text-sm text-gray-400">
              <div className="flex items-center gap-1">
                <User className="h-3 w-3" />
                <span>{patient.age}세 • {getGenderDisplay(patient.gender)}</span>
              </div>
              <div className="flex items-center gap-1">
                <Hash className="h-3 w-3" />
                <span>ID: {patient.id}</span>
              </div>
            </div>
          </div>
          
          {/* 모달리티 배지 */}
          <Badge variant={modalityBadgeVariant(patient.modality) as any}>
            {patient.modality}
          </Badge>
        </div>

        {/* 검사 정보 */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-300">
            <Calendar className="h-4 w-4 text-gray-500" />
            <span>검사일: {formatDate(patient.studyDate)}</span>
          </div>
          
          <div className="flex items-center gap-2 text-sm text-gray-300">
            <Camera className="h-4 w-4 text-gray-500" />
            <span className="truncate">{patient.studyDescription}</span>
          </div>
          
          {/* 이미지 개수 */}
          <div className="flex items-center justify-between pt-2">
            <div className="text-xs text-gray-500">
              영상 {patient.images.length}개
            </div>
            
            {patient.patientId && (
              <div className="text-xs text-gray-500">
                환자번호: {patient.patientId}
              </div>
            )}
          </div>
        </div>

        {/* 추가 메타데이터 (있는 경우) */}
        {(patient.studyInstanceUID || patient.seriesInstanceUID) && (
          <div className="mt-3 pt-3 border-t border-gray-700">
            <div className="text-xs text-gray-500 space-y-1">
              {patient.studyInstanceUID && (
                <div className="truncate">
                  Study UID: {patient.studyInstanceUID}
                </div>
              )}
              {patient.seriesInstanceUID && (
                <div className="truncate">
                  Series UID: {patient.seriesInstanceUID}
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
