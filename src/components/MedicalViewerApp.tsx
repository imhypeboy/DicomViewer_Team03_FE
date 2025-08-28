/**
 * 리팩토링된 의료 영상 뷰어 메인 애플리케이션
 */

'use client';

import React from 'react';
import { useNavigation } from '@/contexts/AppContext';
import ModernLoginPage from './auth/ModernLoginPage';
import SignupPage from './signup-page';
import { MainDashboard } from './pages/MainDashboard';
import { SearchPage } from './pages/SearchPage';
// import { ViewerPage } from './pages/ViewerPage';

export default function MedicalViewerApp() {
  const { viewMode } = useNavigation();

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
      return <div className="h-screen bg-gray-800 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-300 mb-4">DICOM 뷰어</h2>
          <p className="text-gray-500">뷰어 페이지가 곧 구현될 예정입니다.</p>
        </div>
      </div>;
    
    default:
      return <MainDashboard />;
  }
}
