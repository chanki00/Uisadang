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

const RequireShareholderAuth: React.FC<Props> = ({
  meetingIdParamName = 'meetingId',
  verifyPath = '/verifyIdentity',
}) => {
  const loc = useLocation();
  const params = useParams();
  const { user } = useAuth(); // user?.role === 'ADMIN' 이면 인증 패스
  const meetingId = (params as any)?.[meetingIdParamName];

  // 1) 개발 우회 플래그
  if (BYPASS) return <Outlet />;

  // 2) 관리자(Admin)면 주주 인증 없이 통과
  if (user?.role === 'ADMIN') return <Outlet />;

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
