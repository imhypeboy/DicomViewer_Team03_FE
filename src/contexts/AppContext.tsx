/**
 * 애플리케이션 전역 상태 관리
 */

'use client';

import React, { createContext, useContext, useReducer, useCallback, ReactNode } from 'react';
import { ViewMode, Patient, User } from '@/types/medical.types';
import { mockPatients, authenticateUser, searchPatients } from '@/data/mock-data';

// 앱 상태 인터페이스
interface AppState {
  // 인증 상태
  isAuthenticated: boolean;
  currentUser: User | null;
  
  // 네비게이션 상태
  viewMode: ViewMode;
  previousViewMode: ViewMode | null;
  
  // 환자 관련 상태
  selectedPatient: Patient | null;
  patients: Patient[];
  searchTerm: string;
  filteredPatients: Patient[];
  
  // 로딩 및 에러 상태
  isLoading: boolean;
  error: string | null;
}

// 액션 타입
type AppAction =
  | { type: 'LOGIN_SUCCESS'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'SET_VIEW_MODE'; payload: ViewMode }
  | { type: 'SELECT_PATIENT'; payload: Patient }
  | { type: 'SET_SEARCH_TERM'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'CLEAR_ERROR' }
  | { type: 'CLEAR_PATIENT_SELECTION' };

// 초기 상태
const initialState: AppState = {
  isAuthenticated: false,
  currentUser: null,
  viewMode: 'login',
  previousViewMode: null,
  selectedPatient: null,
  patients: mockPatients,
  searchTerm: '',
  filteredPatients: [],
  isLoading: false,
  error: null,
};

// 리듀서
const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        isAuthenticated: true,
        currentUser: action.payload,
        viewMode: 'main',
        error: null,
      };

    case 'LOGOUT':
      return {
        ...initialState,
        patients: state.patients, // 환자 데이터는 유지
      };

    case 'SET_VIEW_MODE':
      return {
        ...state,
        previousViewMode: state.viewMode,
        viewMode: action.payload,
      };

    case 'SELECT_PATIENT':
      return {
        ...state,
        selectedPatient: action.payload,
        viewMode: 'viewer',
      };

    case 'SET_SEARCH_TERM':
      const filteredPatients = searchPatients(action.payload, state.patients);
      return {
        ...state,
        searchTerm: action.payload,
        filteredPatients,
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };

    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };

    case 'CLEAR_PATIENT_SELECTION':
      return {
        ...state,
        selectedPatient: null,
        viewMode: 'search',
      };

    default:
      return state;
  }
};

// 컨텍스트 인터페이스
interface AppContextType {
  state: AppState;
  
  // 인증 액션
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  
  // 네비게이션 액션
  navigateTo: (viewMode: ViewMode) => void;
  goBack: () => void;
  
  // 환자 관련 액션
  selectPatient: (patient: Patient) => void;
  clearPatientSelection: () => void;
  setSearchTerm: (term: string) => void;
  
  // 에러 처리
  setError: (error: string | null) => void;
  clearError: () => void;
  
  // 유틸리티 함수
  hasPermission: (permission: string) => boolean;
  isDoctor: () => boolean;
  isAdmin: () => boolean;
}

// 컨텍스트 생성
const AppContext = createContext<AppContextType | undefined>(undefined);

// 프로바이더 컴포넌트
export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // 로그인 함수
  const login = useCallback(async (username: string, password: string): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'CLEAR_ERROR' });

    try {
      // 실제 환경에서는 API 호출
      await new Promise(resolve => setTimeout(resolve, 1000)); // 로딩 시뮬레이션
      
      const user = authenticateUser(username, password);
      
      if (user) {
        dispatch({ type: 'LOGIN_SUCCESS', payload: user });
        return true;
      } else {
        dispatch({ type: 'SET_ERROR', payload: '잘못된 사용자명 또는 비밀번호입니다.' });
        return false;
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: '로그인 중 오류가 발생했습니다.' });
      return false;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  // 로그아웃 함수
  const logout = useCallback(() => {
    dispatch({ type: 'LOGOUT' });
  }, []);

  // 네비게이션 함수
  const navigateTo = useCallback((viewMode: ViewMode) => {
    dispatch({ type: 'SET_VIEW_MODE', payload: viewMode });
  }, []);

  const goBack = useCallback(() => {
    if (state.previousViewMode) {
      dispatch({ type: 'SET_VIEW_MODE', payload: state.previousViewMode });
    }
  }, [state.previousViewMode]);

  // 환자 선택 함수
  const selectPatient = useCallback((patient: Patient) => {
    dispatch({ type: 'SELECT_PATIENT', payload: patient });
  }, []);

  const clearPatientSelection = useCallback(() => {
    dispatch({ type: 'CLEAR_PATIENT_SELECTION' });
  }, []);

  // 검색어 설정 함수
  const setSearchTerm = useCallback((term: string) => {
    dispatch({ type: 'SET_SEARCH_TERM', payload: term });
  }, []);

  // 에러 처리 함수
  const setError = useCallback((error: string | null) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  // 권한 체크 함수
  const hasPermission = useCallback((permission: string) => {
    return state.currentUser?.permissions.includes(permission as any) ?? false;
  }, [state.currentUser]);

  const isDoctor = useCallback(() => {
    return state.currentUser?.role === 'doctor';
  }, [state.currentUser]);

  const isAdmin = useCallback(() => {
    return state.currentUser?.role === 'admin';
  }, [state.currentUser]);

  const contextValue: AppContextType = {
    state,
    login,
    logout,
    navigateTo,
    goBack,
    selectPatient,
    clearPatientSelection,
    setSearchTerm,
    setError,
    clearError,
    hasPermission,
    isDoctor,
    isAdmin,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

// 커스텀 훅
export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

// 개별 상태 선택 훅들
export const useAuth = () => {
  const { state, login, logout } = useApp();
  return {
    isAuthenticated: state.isAuthenticated,
    currentUser: state.currentUser,
    login,
    logout,
  };
};

export const useNavigation = () => {
  const { state, navigateTo, goBack } = useApp();
  return {
    viewMode: state.viewMode,
    previousViewMode: state.previousViewMode,
    navigateTo,
    goBack,
  };
};

export const usePatients = () => {
  const { state, selectPatient, clearPatientSelection, setSearchTerm } = useApp();
  return {
    selectedPatient: state.selectedPatient,
    patients: state.patients,
    searchTerm: state.searchTerm,
    filteredPatients: state.filteredPatients,
    selectPatient,
    clearPatientSelection,
    setSearchTerm,
  };
};

export const useError = () => {
  const { state, setError, clearError } = useApp();
  return {
    error: state.error,
    isLoading: state.isLoading,
    setError,
    clearError,
  };
};
