import React, { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "../styles/NavbarMega.css";
import { useAuth } from "../contexts/AuthContext";

type NavbarUser = {
  name?: string;
  role?: "USER" | "ADMIN" | string;
  email?: string;
};

const NavbarMega: React.FC = () => {
  const nav = useNavigate();
  const { pathname } = useLocation();

  // ✅ AuthContext 사용: 로그인 상태/유저/로그아웃 모두 컨텍스트로 단일화
  const { user, isLoggedIn, logout } = useAuth();
  const u = (user as unknown as NavbarUser | null) || null;

  const [menuOpen, setMenuOpen] = useState(false);
  const [companyOpen, setCompanyOpen] = useState(false);
  const [docsOpen, setDocsOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);

  // 관리자 인증 때 저장한 회사명(선택 사항)
  const adminCompany = useMemo(
    () => localStorage.getItem("adminCompany") || "",
    [pathname]
  );

  const isActive = (test: (p: string) => boolean) =>
    test(pathname) ? "active" : "";

  const go = (to: string) => () => {
    setMenuOpen(false);
    nav(to);
  };

  // 개최기업입장 빠른 이동 (기존 기능)
  const handleCompanyEntry = () => {
    if (u?.role === "ADMIN") nav("/adminmypage");
    else nav("/admin-verify");
    setMenuOpen(false);
  };

  const handleLogout = async () => {
    // 보조 로컬키 정리(선택)
    localStorage.removeItem("adminCompany");
    // ✅ 컨텍스트 로그아웃: 서버 세션 종료 + 토큰 제거 + 리다이렉트까지 처리
    await logout();
  };

  return (
    <header className="nm-wrap">
      <div className="nm-inner">
        {/* Left: Brand */}
        <div className="nm-left">
          <button
            className="nm-burger"
            aria-label="메뉴 열기"
            onClick={() => setMenuOpen((v) => !v)}
            type="button"
          >
            ☰
          </button>
          <Link to="/" className="nm-brand" onClick={() => setMenuOpen(false)}>
            <img
              src="/logo.png"
              alt="전자주주총회 로고"
              className="nm-logo-img"
            />
            <span className="nm-brand-text">의사당</span>
          </Link>
        </div>

        {/* Center: Primary nav */}
        <nav className="nm-center" aria-label="주요 탐색">
          <button
            className={`nm-link ${isActive((p) => p.startsWith("/schedule"))}`}
            onClick={go("/schedule/ongoing")}
            aria-current={pathname.startsWith("/schedule") ? "page" : undefined}
            type="button"
          >
            주주총회
          </button>

          {/* 개최기업입장 - 드롭다운 */}
          <div
            className={`nm-dropdown ${companyOpen ? "open" : ""}`}
            onMouseEnter={() => setCompanyOpen(true)}
            onMouseLeave={() => setCompanyOpen(false)}
          >
            <button
              className={`nm-link nm-link-caret ${isActive(
                (p) => p.startsWith("/admin") || p.startsWith("/createmeeting")
              )}`}
              onClick={() => setCompanyOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={companyOpen}
              type="button"
            >
              개최기업 메뉴
              {u?.role === "ADMIN" && adminCompany && (
                <span className="nm-chip" title={adminCompany}>
                  {adminCompany}
                </span>
              )}
            </button>
            <div className="nm-menu" role="menu" aria-label="개최기업 메뉴">
              <button
                className="nm-item"
                onClick={go("/createmeeting")}
                type="button"
              >
                총회 생성
              </button>
              {u?.role !== "ADMIN" ? (
                <button
                  className="nm-item"
                  onClick={go("/admin-verify")}
                  type="button"
                >
                  관리자 인증
                </button>
              ) : (
                <button
                  className="nm-item"
                  onClick={go("/adminmypage")}
                  type="button"
                >
                  관리자 페이지
                </button>
              )}
            </div>
          </div>

          {/* 전자문서 드롭다운 */}
          <div
            className={`nm-dropdown ${docsOpen ? "open" : ""}`}
            onMouseEnter={() => setDocsOpen(true)}
            onMouseLeave={() => setDocsOpen(false)}
          >
            <button
              className={`nm-link nm-link-caret ${isActive((p) =>
                p.startsWith("/documents")
              )}`}
              onClick={() => setDocsOpen((v) => !v)}
              aria-expanded={docsOpen}
              aria-haspopup="menu"
              type="button"
            >
              전자문서
            </button>
            <div className="nm-menu" role="menu" aria-label="전자문서 메뉴">
              <button
                className="nm-item"
                onClick={go("/documents/upload/proposal")}
                type="button"
              >
                주주제안서
              </button>
              <button
                className="nm-item"
                onClick={go("/documents/upload/question")}
                type="button"
              >
                사전질의서
              </button>
              <button
                className="nm-item"
                onClick={go("/documents/upload/proxy")}
                type="button"
              >
                위임장
              </button>
              <button
                className="nm-item"
                onClick={go("/documents/upload/notarization")}
                type="button"
              >
                공증위임장
              </button>
              <button
                className="nm-item"
                onClick={go("/documents/upload/split_vote")}
                type="button"
              >
                불통일투표
              </button>
            </div>
          </div>
        </nav>

        {/* Right: Auth/User */}
        <div className="nm-right">
          {isLoggedIn && u ? (
            <div
              className={`nm-dropdown ${userOpen ? "open" : ""}`}
              onMouseEnter={() => setUserOpen(true)}
              onMouseLeave={() => setUserOpen(false)}
            >
              <button
                className="nm-user"
                onClick={() => setUserOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={userOpen}
                type="button"
              >
                <span className="nm-avatar">{(u.name || "U").slice(0, 1)}</span>
                <span className="nm-username">{u.name || "사용자"}</span>
              </button>
              <div
                className="nm-menu nm-menu-right"
                role="menu"
                aria-label="사용자 메뉴"
              >
                <button
                  className="nm-item"
                  onClick={go("/Jujumypage")}
                  type="button"
                >
                  마이페이지
                </button>
                {u.role !== "ADMIN" ? (
                  <button
                    className="nm-item"
                    onClick={go("/admin-verify")}
                    type="button"
                  >
                    관리자 인증
                  </button>
                ) : (
                  <button
                    className="nm-item"
                    onClick={go("/adminmypage")}
                    type="button"
                  >
                    관리자 페이지
                  </button>
                )}
                <div className="nm-divider" />
                <button
                  className="nm-item danger"
                  onClick={handleLogout}
                  type="button"
                >
                  로그아웃
                </button>
              </div>
            </div>
          ) : (
            <button className="nm-cta" onClick={go("/login")} type="button">
              로그인
            </button>
          )}
        </div>
      </div>

      {/* Mobile flyout */}
      <div
        className={`nm-flyout ${menuOpen ? "open" : ""}`}
        onClick={() => setMenuOpen(false)}
      >
        <div className="nm-flyout-panel" onClick={(e) => e.stopPropagation()}>
          <button
            className="nm-flyout-close"
            onClick={() => setMenuOpen(false)}
            type="button"
          >
            ×
          </button>

          <div className="nm-flyout-section">
            <div className="nm-flyout-title">탐색</div>
            <button
              className="nm-item"
              onClick={go("/schedule/ongoing")}
              type="button"
            >
              주주입장
            </button>
            <button
              className="nm-item"
              onClick={handleCompanyEntry}
              type="button"
            >
              개최기업입장
            </button>
            <div className="nm-sublist">
              <button
                className="nm-item"
                onClick={go("/createmeeting")}
                type="button"
              >
                총회 생성
              </button>
              {u?.role !== "ADMIN" ? (
                <button
                  className="nm-item"
                  onClick={go("/admin-verify")}
                  type="button"
                >
                  관리자 인증
                </button>
              ) : (
                <button
                  className="nm-item"
                  onClick={go("/adminmypage")}
                  type="button"
                >
                  관리자 페이지
                </button>
              )}
            </div>
          </div>

          <div className="nm-flyout-section">
            <div className="nm-flyout-title">전자문서</div>
            <button
              className="nm-item"
              onClick={go("/documents/upload/proposal")}
              type="button"
            >
              주주제안서
            </button>
            <button
              className="nm-item"
              onClick={go("/documents/upload/question")}
              type="button"
            >
              사전질의서
            </button>
            <button
              className="nm-item"
              onClick={go("/documents/upload/proxy")}
              type="button"
            >
              위임장
            </button>
            <button
              className="nm-item"
              onClick={go("/documents/upload/notarization")}
              type="button"
            >
              공증위임장
            </button>
            <button
              className="nm-item"
              onClick={go("/documents/upload/split_vote")}
              type="button"
            >
              불통일투표
            </button>
          </div>

          <div className="nm-flyout-section">
            <div className="nm-flyout-title">계정</div>
            {isLoggedIn && u ? (
              <>
                <div className="nm-userline">
                  <span className="nm-avatar">
                    {(u.name || "U").slice(0, 1)}
                  </span>
                  <div>
                    <div className="nm-username">{u.name || "사용자"}</div>
                    <div className="nm-role">ROLE: {u.role || "USER"}</div>
                  </div>
                </div>
                <button
                  className="nm-item"
                  onClick={go("/Jujumypage")}
                  type="button"
                >
                  마이페이지
                </button>
                {u.role !== "ADMIN" ? (
                  <button
                    className="nm-item"
                    onClick={go("/admin-verify")}
                    type="button"
                  >
                    관리자 인증
                  </button>
                ) : (
                  <button
                    className="nm-item"
                    onClick={go("/adminmypage")}
                    type="button"
                  >
                    관리자 페이지
                  </button>
                )}
                <button
                  className="nm-item danger"
                  onClick={handleLogout}
                  type="button"
                >
                  로그아웃
                </button>
              </>
            ) : (
              <button
                className="nm-cta full"
                onClick={go("/login")}
                type="button"
              >
                로그인
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default NavbarMega;
