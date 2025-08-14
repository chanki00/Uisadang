// src/hooks/useShareholderAuth.ts
export const authKey = (meetingId: string | number) =>
  `shareholderAuth:${meetingId}`;

export function isVerified(meetingId: string | number): boolean {
  if (import.meta.env.VITE_AUTH_BYPASS === 'true') return true; // 개발 우회
  try {
    const v = localStorage.getItem(authKey(meetingId));
    if (!v) return false;
    const parsed = JSON.parse(v);
    return !!parsed?.verified;
  } catch {
    return false;
  }
}

export function setVerified(meetingId: string | number, payload?: any) {
  localStorage.setItem(
    authKey(meetingId),
    JSON.stringify({
      verified: true,
      at: new Date().toISOString(),
      ...payload,
    })
  );
}

export function clearVerified(meetingId: string | number) {
  localStorage.removeItem(authKey(meetingId));
}
