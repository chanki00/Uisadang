// src/components/RequireShareholderAuth.tsx
import React from 'react';
import { Navigate, Outlet, useLocation, useParams } from 'react-router-dom';
import { isVerified } from '../hooks/useShareholderAuth';
import { useAuth } from '../contexts/AuthContext';

type Props = {
  meetingIdParamName?: string; // 기본: 'meetingId'
  verifyPath?: string;         // 기본: '/verifyIdentity'
};

const BYPASS = import.meta.env.VITE_AUTH_BYPASS === 'true';

// user 객체에서 ADMIN 여부를 유연하게 판정하는 헬퍼
function isAdminUser(user: unknown): boolean {
  const u = user as any;
  const role =
    u?.role ??
    u?.authority ??
    (Array.isArray(u?.roles) && u.roles[0]) ??
    (Array.isArray(u?.authorities) && u.authorities[0]);
  return role === 'ADMIN' || role === 'ROLE_ADMIN';
}

const RequireShareholderAuth: React.FC<Props> = ({
  meetingIdParamName = 'meetingId',
  verifyPath = '/verifyIdentity',
}) => {
  const loc = useLocation();
  const params = useParams();
  // AuthContext 쪽에서 loading/isLoading 같은 플래그를 제공한다고 가정
  // 만약 없다면 아래에서 accessToken 존재 시 로딩 상태로 간주하는 보강 로직도 포함함
  const auth = useAuth() as any;
  const user = auth?.user;
  const isLoadingAuth: boolean =
    (auth?.loading ?? auth?.isLoading ?? false) ||
    // 보강: 토큰은 있는데 user 아직 없으면 로딩중으로 간주
    (!!localStorage.getItem('accessToken') && !user);

  const meetingId = (params as any)?.[meetingIdParamName];

  // 0) 개발 우회 플래그: 로컬이면 모두 통과
  if (BYPASS) return <Outlet />;

  // 1) 아직 유저 로딩 중이면 판단을 미룸 (리다이렉트 금지)
  if (isLoadingAuth) return null; // 또는 스피너 컴포넌트

  // 2) 관리자(Admin)면 주주 인증 없이 통과
  if (isAdminUser(user)) return <Outlet />;

  // 3) 그 외(일반 사용자): 주주 인증 여부 확인
  if (meetingId && !isVerified(meetingId)) {
    const redirect = encodeURIComponent(loc.pathname + loc.search);
    return (
      <Navigate
        to={`${verifyPath}?meetingId=${meetingId}&redirect=${redirect}`}
        replace
      />
    );
  }

  return <Outlet />;
};

export default RequireShareholderAuth;
