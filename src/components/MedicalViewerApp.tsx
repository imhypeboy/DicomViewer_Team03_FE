/**
 * 리팩토링된 의료 영상 뷰어 메인 애플리케이션
 */

'use client';

import React from 'react';
import { useNavigation, useApp } from '@/contexts/AppContext';
import ModernLoginPage from './auth/ModernLoginPage';
import SignupPage from './signup-page';
import { MainDashboard } from './pages/MainDashboard';
import { SearchPage } from './pages/SearchPage';
import { ViewerPage } from './pages/ViewerPage';

export default function MedicalViewerApp() {
  const { viewMode } = useNavigation();
  const { selectedPatient } = useApp();

  switch (viewMode) {
    case 'login':
      return <ModernLoginPage />;
    
    case 'signup':
      return <SignupPage />;
    
    case 'main':
      return <MainDashboard />;
    
    case 'search':
      return <SearchPage />;
    
            case 'viewer':
          // 선택된 환자에 따라 studyKey 결정 (실제로는 환자 ID와 매핑)
          const studyKey = selectedPatient?.id === 'PATIENT-001' ? 'study-001' : 
                          selectedPatient?.id === 'PATIENT-002' ? 'study-002' : 'study-001';
          return <ViewerPage studyKey={studyKey} />;
    
    default:
      return <MainDashboard />;
  }
}
