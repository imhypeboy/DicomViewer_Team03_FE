/**
 * 환자 검색 컴포넌트
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PatientCard } from './PatientCard';
import { Search, Filter, X } from 'lucide-react';
import { usePatients } from '@/contexts/AppContext';
import { ModalityType, Patient } from '@/types/medical.types';

// 모달리티 필터 옵션
const modalityOptions: ModalityType[] = ['CT', 'MRI', 'X-Ray', 'US', 'PET', 'SPECT'];

interface PatientSearchProps {
  onPatientSelect?: (patient: Patient) => void;
}

export const PatientSearch: React.FC<PatientSearchProps> = ({
  onPatientSelect,
}) => {
  const { 
    searchTerm, 
    filteredPatients, 
    setSearchTerm, 
    selectPatient 
  } = usePatients();

  const [selectedModalities, setSelectedModalities] = useState<ModalityType[]>([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm);

  // 디바운스를 위한 검색어 업데이트
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(localSearchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [localSearchTerm, setSearchTerm]);

  // 모달리티 필터 적용
  const filteredByModality = selectedModalities.length > 0
    ? filteredPatients.filter(patient => 
        selectedModalities.includes(patient.modality)
      )
    : filteredPatients;

  const handlePatientSelect = (patient: Patient) => {
    selectPatient(patient);
    onPatientSelect?.(patient);
  };

  const toggleModality = (modality: ModalityType) => {
    setSelectedModalities(prev => 
      prev.includes(modality)
        ? prev.filter(m => m !== modality)
        : [...prev, modality]
    );
  };

  const clearFilters = () => {
    setSelectedModalities([]);
    setLocalSearchTerm('');
  };

  const hasActiveFilters = selectedModalities.length > 0 || localSearchTerm.trim() !== '';

  return (
    <div className="space-y-6">
      {/* 검색 헤더 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              환자 검색
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className={isFilterOpen ? 'bg-gray-700' : ''}
              >
                <Filter className="h-4 w-4 mr-2" />
                필터
              </Button>
              
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="text-red-400 hover:text-red-300"
                >
                  <X className="h-4 w-4 mr-2" />
                  초기화
                </Button>
              )}
            </div>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* 검색 입력 */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
            <Input
              type="text"
              placeholder="환자명, ID, 또는 검사 설명을 입력하세요..."
              value={localSearchTerm}
              onChange={(e) => setLocalSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* 모달리티 필터 */}
          {isFilterOpen && (
            <div className="space-y-3 p-4 bg-gray-800 rounded-lg border border-gray-600">
              <div className="text-sm font-medium text-gray-300">
                모달리티로 필터링
              </div>
              <div className="flex flex-wrap gap-2">
                {modalityOptions.map((modality) => (
                  <Badge
                    key={modality}
                    variant={selectedModalities.includes(modality) ? 'default' : 'outline'}
                    className="cursor-pointer hover:bg-red-700"
                    onClick={() => toggleModality(modality)}
                  >
                    {modality}
                  </Badge>
                ))}
              </div>
              
              {selectedModalities.length > 0 && (
                <div className="text-xs text-gray-500">
                  {selectedModalities.length}개 모달리티 선택됨
                </div>
              )}
            </div>
          )}

          {/* 검색 결과 요약 */}
          {localSearchTerm.trim() !== '' && (
            <div className="text-sm text-gray-400">
              {filteredByModality.length}개의 검색 결과
              {selectedModalities.length > 0 && 
                ` (${selectedModalities.join(', ')} 모달리티)`
              }
            </div>
          )}
        </CardContent>
      </Card>

      {/* 검색 결과 */}
      <div>
        {localSearchTerm.trim() === '' && selectedModalities.length === 0 ? (
          <div className="text-center py-12">
            <Search className="h-12 w-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-400 mb-2">
              환자 검색
            </h3>
            <p className="text-gray-500">
              환자명, ID, 또는 검사 설명을 입력하여 검색하세요.
            </p>
          </div>
        ) : filteredByModality.length === 0 ? (
          <div className="text-center py-12">
            <Search className="h-12 w-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-400 mb-2">
              검색 결과 없음
            </h3>
            <p className="text-gray-500">
              입력하신 조건에 맞는 환자를 찾을 수 없습니다.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredByModality.map((patient) => (
              <PatientCard
                key={patient.id}
                patient={patient}
                onClick={handlePatientSelect}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
