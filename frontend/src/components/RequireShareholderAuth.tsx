// src/components/RequireShareholderAuth.tsx
import React from 'react';
import { Navigate, Outlet, useLocation, useParams } from 'react-router-dom';
import { isVerified } from '../hooks/useShareholderAuth';

type Props = {
  meetingIdParamName?: string; // 기본: 'meetingId'
  verifyPath?: string;         // 기본: '/verifyIdentity'
};

const RequireShareholderAuth: React.FC<Props> = ({
  meetingIdParamName = 'meetingId',
  verifyPath = '/verifyIdentity',
}) => {
  const loc = useLocation();
  const params = useParams();
  const meetingId = (params as any)[meetingIdParamName];

  if (!meetingId) return <Navigate to="/" replace />;

  if (!isVerified(meetingId)) {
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
