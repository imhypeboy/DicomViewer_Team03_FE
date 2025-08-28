/**
 * 메인 대시보드 페이지
 */

import React from 'react';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Monitor, 
  Users, 
  FileImage, 
  Activity,
  TrendingUp,
  Calendar,
  Clock
} from 'lucide-react';
import { useApp, useAuth } from '@/contexts/AppContext';

export const MainDashboard: React.FC = () => {
  const { navigateTo } = useApp();
  const { currentUser } = useAuth();

  // 대시보드 통계 (실제 환경에서는 API에서 가져올 데이터)
  const stats = {
    totalPatients: 1247,
    todayStudies: 23,
    activeViewers: 8,
    systemUptime: '99.9%',
  };

  const recentActivities = [
    { id: 1, action: '새 환자 등록', patient: '김철수', time: '5분 전', type: 'patient' },
    { id: 2, action: 'CT 스캔 완료', patient: '이영희', time: '12분 전', type: 'study' },
    { id: 3, action: '판독 완료', patient: '박민수', time: '25분 전', type: 'report' },
    { id: 4, action: '시스템 백업', patient: '', time: '1시간 전', type: 'system' },
  ];

  const quickActions = [
    {
      title: '환자 검색',
      description: '환자 정보 및 영상 검색',
      icon: Users,
      action: () => navigateTo('search'),
      color: 'blue',
    },
    {
      title: '새 스터디',
      description: '새로운 검사 등록',
      icon: FileImage,
      action: () => console.log('새 스터디'),
      color: 'green',
    },
    {
      title: '시스템 모니터링',
      description: '시스템 상태 확인',
      icon: Activity,
      action: () => console.log('모니터링'),
      color: 'yellow',
    },
  ];

  return (
    <div className="h-screen bg-gray-800 flex flex-col">
      <Header currentView="main" />
      
      <div className="flex-1 flex">
        <Sidebar currentView="main" />
        
        {/* 메인 컨텐츠 영역 */}
        <main className="flex-1 p-6 overflow-auto">
          {/* 환영 메시지 */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-100 mb-2">
              안녕하세요, {currentUser?.name}님! 👋
            </h1>
            <p className="text-gray-400">
              의료영상뷰어 대시보드에 오신 것을 환영합니다.
            </p>
          </div>

          {/* 통계 카드들 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-400">
                  총 환자 수
                </CardTitle>
                <Users className="h-4 w-4 text-gray-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-100">
                  {stats.totalPatients.toLocaleString()}
                </div>
                <p className="text-xs text-green-400 mt-1">
                  <TrendingUp className="inline h-3 w-3 mr-1" />
                  +12% 이번 달
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-400">
                  오늘 검사
                </CardTitle>
                <Calendar className="h-4 w-4 text-gray-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-100">
                  {stats.todayStudies}
                </div>
                <p className="text-xs text-blue-400 mt-1">
                  +3 새로운 검사
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-400">
                  활성 뷰어
                </CardTitle>
                <Monitor className="h-4 w-4 text-gray-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-100">
                  {stats.activeViewers}
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  현재 접속 중
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-400">
                  시스템 가동률
                </CardTitle>
                <Activity className="h-4 w-4 text-gray-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-100">
                  {stats.systemUptime}
                </div>
                <p className="text-xs text-green-400 mt-1">
                  안정적 운영
                </p>
              </CardContent>
            </Card>
          </div>

          {/* 메인 컨텐츠 그리드 */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 빠른 실행 */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>빠른 실행</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {quickActions.map((action, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      className="h-24 flex flex-col items-center justify-center gap-2 hover:bg-gray-700"
                      onClick={action.action}
                    >
                      <action.icon className="h-8 w-8" />
                      <div className="text-center">
                        <div className="font-medium">{action.title}</div>
                        <div className="text-xs text-gray-400">
                          {action.description}
                        </div>
                      </div>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* 최근 활동 */}
            <Card>
              <CardHeader>
                <CardTitle>최근 활동</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivities.map((activity) => (
                    <div
                      key={activity.id}
                      className="flex items-start space-x-3 text-sm"
                    >
                      <div className="flex-shrink-0">
                        <Clock className="h-4 w-4 text-gray-500 mt-0.5" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <p className="text-gray-200">
                            {activity.action}
                            {activity.patient && (
                              <span className="text-gray-400">
                                {' '}- {activity.patient}
                              </span>
                            )}
                          </p>
                          <Badge variant="secondary" className="text-xs">
                            {activity.type}
                          </Badge>
                        </div>
                        <p className="text-gray-500 text-xs">
                          {activity.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 시작하기 버튼 */}
          <div className="mt-8 text-center">
            <Button
              size="lg"
              onClick={() => navigateTo('search')}
              className="px-8"
            >
              <Monitor className="h-5 w-5 mr-2" />
              환자 검색 시작하기
            </Button>
          </div>
        </main>
      </div>
    </div>
  );
};
