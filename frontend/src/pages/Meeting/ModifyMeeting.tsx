import React, { useEffect, useMemo, useState } from "react";
import "../../styles/CreateMeeting.css";
import "../../styles/AgendaItem.css";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useModifyMeeting } from "../../hooks/useModifyMeeting";
import { useModifyAgenda } from "../../hooks/useModifyAgenda";
import { useCreateAgenda } from "../../hooks/useCreateAgenda";
import axiosInstance from "../../hooks/axiosInstance";

interface Agenda {
  id?: number;
  title: string;
  description: string;
  type: string;
}

const ModifyMeeting: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const { modifyMeeting } = useModifyMeeting();
  const { modifyAgenda } = useModifyAgenda();
  const { createAgenda } = useCreateAgenda();

  const [meeting, setMeeting] = useState({
    title: "",
    companyName: "",
    date: "",
    time: "",
    location: "",
    status: "",
    description: "",
    isPublic: false,
    mode: "",
    file: null as File | null,
  });

  const [agendas, setAgendas] = useState<Agenda[]>([
    { title: "", description: "", type: "" },
  ]);

  const isOffline = meeting.mode === "offline";

  // 초기 데이터 로드
  useEffect(() => {
    const fetchMeetingDetails = async () => {
      if (!id) return;
      try {
        const meetingRes = await axiosInstance.get(`/v1/meeting/id/${id}`);
        const agendaRes = await axiosInstance.get(`/v1/agenda/meeting/${id}`);

        const [datePart, timePart] = String(meetingRes.data.datetime).split("T");
        const time = (timePart || "").slice(0, 5);

        setMeeting({
          title: meetingRes.data.title ?? "",
          companyName: meetingRes.data.companyName ?? "",
          date: datePart ?? "",
          time: time ?? "",
          location: meetingRes.data.location ?? "",
          status: meetingRes.data.status ?? "예정",
          description: meetingRes.data.description ?? "",
          isPublic: !!meetingRes.data.isPublic,
          mode: meetingRes.data.isOffline ? "offline" : "online",
          file: null,
        });

        setAgendas(
            (agendaRes.data ?? []).map((a: any) => ({
              id: a.id,
              title: a.title ?? "",
              description: a.description ?? "",
              type: a.type ?? "",
            }))
        );
      } catch (error) {
        console.error("총회 불러오기 실패", error);
      }
    };
    fetchMeetingDetails();
  }, [id]);

  // 핸들러
  const handleChange = (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const target = e.target as HTMLInputElement;
    const { name, value, type, checked } = target;
    setMeeting((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleAgendaChange = (
      idx: number,
      field: "title" | "description" | "type",
      value: string
  ) => {
    setAgendas((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: value };
      return copy;
    });
  };

  const addAgenda = () =>
      setAgendas((prev) => [...prev, { title: "", description: "", type: "" }]);

  // 삭제 API가 없다면: 기존(id 있음) 안건은 삭제 막기, 신규만 제거
  const removeAgenda = (idx: number) =>
      setAgendas((prev) => {
        const target = prev[idx];
        if (target?.id) {
          alert("기존 안건은 이 화면에서 삭제할 수 없습니다.");
          return prev;
        }
        return prev.filter((_, i) => i !== idx);
      });

  const canSubmit = useMemo(
      () => !!meeting.title && !!meeting.companyName && !!meeting.date && !!meeting.time && !!meeting.mode,
      [meeting]
  );

  // 저장
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !id) {
      alert("로그인이 필요합니다.");
      return;
    }

    const datetime = new Date(`${meeting.date}T${meeting.time}`);
    const payload = {
      title: meeting.title,
      companyName: meeting.companyName,
      description: meeting.description,
      isOffline,
      location: meeting.location,
      isPublic: meeting.isPublic,
      status: meeting.status || "예정",
      totalStocks: 0,
      videoUrl: "",
      hostId: user.id,
      datetime: datetime.toISOString(),
    };

    try {
      // 총회 수정
      await modifyMeeting(Number(id), payload as any);

      // 안건 수정/생성
      for (const ag of agendas) {
        if (ag.id) {
          await modifyAgenda({
            id: ag.id,
            meetingId: Number(id),
            title: ag.title,
            description: ag.description,
            type: ag.type,
            issuedStocks: 0, // 스키마에 맞게 유지
          } as any);
        } else {
          await createAgenda({
            meetingId: Number(id),
            title: ag.title,
            description: ag.description,
            type: ag.type,
            issuedStocks: 0,
          } as any);
        }
      }

      alert("총회가 성공적으로 수정되었습니다");
      navigate(`/schedule/detail/${id}`);
    } catch (err) {
      console.error(err);
      alert("총회 수정 중 오류가 발생했습니다.");
    }
  };

  return (
      <div className="meeting-container">
        <h2>총회 수정</h2>

        <form onSubmit={handleSubmit}>
          {/* 기본 정보 */}
          <div className="section-card">
            <div className="section-title">기본 정보</div>
            <div className="grid-2">
              <div className="form-row">
                <label>총회명 *</label>
                <input name="title" value={meeting.title} onChange={handleChange} required />
              </div>
              <div className="form-row">
                <label>회사명 *</label>
                <input name="companyName" value={meeting.companyName} onChange={handleChange} required />
              </div>
            </div>
          </div>

          {/* 일정 */}
          <div className="section-card">
            <div className="section-title">일정</div>
            <div className="grid-2">
              <div className="form-row">
                <label>총회 날짜 *</label>
                <input type="date" name="date" value={meeting.date} onChange={handleChange} required />
              </div>
              <div className="form-row">
                <label>총회 시간 *</label>
                <input type="time" name="time" value={meeting.time} onChange={handleChange} required />
              </div>
            </div>
          </div>

          {/* 진행/공개/장소 */}
          <div className="section-card">
            <div className="section-title">진행 및 공개 설정</div>
            <div className="grid-2">
              <div className="form-row">
                <label>진행 방식 *</label>
                <select name="mode" value={meeting.mode} onChange={handleChange} required>
                  <option value="">방식 선택</option>
                  <option value="offline">오프라인</option>
                  <option value="online">온라인</option>
                </select>
              </div>
              <div className="form-row">
                <label>장소</label>
                <input
                    name="location"
                    value={meeting.location}
                    onChange={handleChange}
                    required={isOffline}
                    disabled={!isOffline}
                    placeholder="온라인 선택 시 장소는 비활성화됩니다."
                />
              </div>
            </div>

            <div className="form-row" style={{ marginTop: 10 }}>
              <label className="checkbox">
                <input
                    type="checkbox"
                    name="isPublic"
                    checked={meeting.isPublic}
                    onChange={handleChange}
                />
                공개 총회 (누구나 시청 가능)
              </label>
            </div>
          </div>

          {/* 설명 */}
          <div className="section-card">
            <div className="section-title">설명</div>
            <div className="form-row">
              <label>총회 설명</label>
              <textarea
                  name="description"
                  value={meeting.description}
                  onChange={handleChange}
                  placeholder="총회의 목적, 주요 내용 등을 입력하세요"
              />
            </div>
          </div>

          {/* 안건 (플랫, 카드 구분 없음) */}
          <div className="section-card">
            <div className="section-title">안건 수정</div>

            <div className="agenda-plain-list">
              {agendas.map((agenda, idx) => (
                  <div key={agenda.id ?? `new-${idx}`} className="agenda-plain-item">
                    <div className="agenda-inline-head">
                      <span className="agenda-pill">안건 {idx + 1}{!agenda.id ? " (신규)" : ""}</span>
                      <button
                          type="button"
                          className="icon-btn"
                          onClick={() => removeAgenda(idx)}
                          aria-label="안건 제거"
                      >
                        {!agenda.id ? "제거" : "삭제 불가"}
                      </button>
                    </div>

                    <div className="grid-2">
                      <div className="form-row">
                        <label>안건 제목</label>
                        <input
                            value={agenda.title}
                            onChange={(e) => handleAgendaChange(idx, "title", e.target.value)}
                            placeholder="예: 제55기 재무제표 승인"
                        />
                      </div>

                      <div className="form-row">
                        <label>안건 유형 *</label>
                        <select
                            value={agenda.type}
                            onChange={(e) => handleAgendaChange(idx, "type", e.target.value)}
                            required
                        >
                          <option value="">유형 선택</option>
                          <option value="보통결의">보통결의</option>
                          <option value="특별결의">특별결의</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-row3">
                      <label>안건 내용</label>
                      <textarea
                          value={agenda.description}
                          onChange={(e) => handleAgendaChange(idx, "description", e.target.value)}
                          placeholder="안건에 대한 상세 설명"
                      />
                    </div>
                  </div>
              ))}

              <button className="create2" type="button" onClick={addAgenda}>
                + 안건 추가
              </button>
            </div>
          </div>

          {/* CTA */}
          <div
              className="form-row2 sticky"
              style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 12 }}
          >
            <button type="button" className="back-button" onClick={() => navigate(-1)}>
              뒤로 가기
            </button>
            <button type="submit" className="submit-button" disabled={!canSubmit}>
              수정 저장
            </button>
          </div>
        </form>
      </div>
  );
};

export default ModifyMeeting;
