// DocumentUploadPage.tsx
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import '../../styles/DocumentUploadPage.css';
import { useMeetingDetail } from '../../hooks/useMeetingDetail';
import axiosInstance from '../../hooks/axiosInstance';

import ProposalForm from './ProposalForm';
import ProxyForm from './ProxyForm';
import SplitVoteForm from './SplitVoteForm';
import QuestionForm from './QuestionForm';
import NotarizationForm from './NotarizationForm';

type UploadType = 'proxy' | 'split_vote' | 'proposal' | 'question' | 'notarization';

interface FileUploadResponse {
  fileName: string; // S3에 저장된 고유 파일명 (예: uuid_원본이름.ext)
  filePath: string; // S3 경로 또는 키
}

const DocumentUploadPage: React.FC = () => {
  const { type, id } = useParams();
  const uploadType = (type as UploadType) || 'proposal';
  const meetingId = Number(id);
  const { data: meeting, loading, error } = useMeetingDetail(meetingId);

  const [file, setFile] = useState<File | null>(null);
  const [agenda, setAgenda] = useState<string[]>([]);
  const [authenticated, setAuthenticated] = useState(false);

  const [proposalTitle, setProposalTitle] = useState('');
  const [proposalContent, setProposalContent] = useState('');

  const [questionTitle, setQuestionTitle] = useState('');
  const [questionContent, setQuestionContent] = useState('');

  const [nationality, setNationality] = useState('');
  const [proxyName, setProxyName] = useState('');
  const [delegatedStocks, setDelegatedStocks] = useState('');
  const [jujuNum, setJujuNum] = useState('');

  const [submitting, setSubmitting] = useState(false);

  const formTitle =
    {
      proxy: '위임장 제출',
      split_vote: '불통일 의결권 행사서 제출',
      proposal: '주주제안서 제출',
      question: '사전질의서 제출',
      notarization: '공증위임장 제출',
    }[uploadType] || '문서 제출';

  const endpoints: Record<UploadType, string> = {
    proxy: '/v1/proxy-file/uploads',
    proposal: '/v1/proposal/uploads',
    question: '/v1/question/uploads',
    split_vote: '/v1/split-vote/uploads',
    notarization: '/v1/notarization/uploads',
  };

  const validate = () => {
    if (!file) return '파일을 선택해주세요.';
    if (uploadType === 'proxy' && !authenticated) return 'PASS 인증이 필요합니다.';
    if (!jujuNum) return '주주번호(jujuNum)를 입력해주세요.';

    if (uploadType === 'proposal' && (!proposalTitle || !proposalContent)) {
      return '제안서 제목과 내용을 입력해주세요.';
    }
    if (uploadType === 'question' && (!questionTitle || !questionContent)) {
      return '질문 제목과 내용을 입력해주세요.';
    }
    if (uploadType === 'split_vote' && agenda.length === 0) {
      return '하나 이상의 안건을 선택해주세요.';
    }
    if (uploadType === 'proxy' && !delegatedStocks) {
      return '위임 주식 수를 입력해주세요.';
    }
    if (uploadType === 'notarization' && (!nationality || !proxyName || !delegatedStocks)) {
      return '국적, 대리인 성명, 위임 주식 수를 입력해주세요.';
    }
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const msg = validate();
    if (msg) return alert(msg);

    try {
      setSubmitting(true);

      // [1] 파일 업로드 (multipart/form-data)
      const form = new FormData();
      form.append('file', file as File);

      // axiosInstance는 baseURL/인증헤더 포함 가정
      const uploadRes = await axiosInstance.post<FileUploadResponse>('/v1/file/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const { fileName, filePath } = uploadRes.data;

      // [2] DTO 구성 후 각 문서 엔드포인트로 제출
      const basePayload = {
        meetingId,
        jujuNum,
        // ⬇️ 백엔드 DTO 명세에 맞춰 사용
        fileName, // S3 저장명
        filePath, // S3 키/경로
        submittedAt: new Date().toISOString(),
        status: '대기',
      };

      let dto: any = { ...basePayload };

      switch (uploadType) {
        case 'proxy':
          dto = {
            ...basePayload,
            delegatedStocks: Number(delegatedStocks),
            ownedStocks: 0,
          };
          break;
        case 'proposal':
          dto = {
            ...basePayload,
            proposalTitle,
            proposalContent,
          };
          break;
        case 'question':
          dto = {
            ...basePayload,
            questionTitle,
            questionContent,
          };
          break;
        case 'split_vote':
          dto = {
            ...basePayload,
            agenda: agenda.join(','),
          };
          break;
        case 'notarization':
          dto = {
            ...basePayload,
            nationality,
            proxyName,
            delegatedStocks: Number(delegatedStocks),
          };
          break;
      }

      const res = await axiosInstance.post(endpoints[uploadType], dto);
      if (res.status >= 200 && res.status < 300) {
        alert('제출 완료!');
        // 폼 리셋(선택)
        setFile(null);
      } else {
        throw new Error('제출 실패');
      }
    } catch (err) {
      console.error(err);
      alert('제출 중 오류가 발생했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderNotice = () => {
    switch (uploadType) {
      case 'proxy':
        return '※ 위임장은 총회 참석이 어려운 주주가 대리인을 지정하여 위임할 수 있는 서류입니다.';
      case 'split_vote':
        return '※ 안건별로 찬반이 다른 경우 작성하는 서류입니다.';
      case 'proposal':
        return '※ 주주가 안건을 제안할 때 작성하는 서류입니다.';
      case 'question':
        return '※ 총회 전 질문사항을 제출할 때 사용합니다.';
      case 'notarization':
        return '※ 법적 효력을 위한 공증 위임장입니다.';
      default:
        return '';
    }
  };

  return (
    <div className="document-upload-container">
      <div className="document-upload-card">
        <h2 style={{ textAlign: 'center', marginBottom: '1rem' }}>
          {loading ? '총회 정보 불러오는 중...' : error ? error : `${meeting?.title} - ${formTitle}`}
        </h2>

        <div className="form-section">
          <div><strong>회사명:</strong> {meeting?.companyName || '(회사명 없음)'}</div>
          <div><strong>일시:</strong> {meeting?.datetime || '(정보 없음)'}</div>
          <div><strong>장소:</strong> {meeting?.location || '(온라인으로만 진행됨)'}</div>
          <div><strong>내용:</strong> {meeting?.description || '(내용 없음)'}</div>
        </div>

        <div style={{ backgroundColor: '#f3f3f3', padding: '1rem', borderRadius: '5px', marginBottom: '1rem' }}>
          {renderNotice()}
        </div>

        <form onSubmit={handleSubmit}>
          {uploadType === 'proposal' && (
            <ProposalForm
              proposalTitle={proposalTitle}
              proposalContent={proposalContent}
              jujuNum={jujuNum}
              onChangeTitle={setProposalTitle}
              onChangeContent={setProposalContent}
              onChangeJujuNum={setJujuNum}
            />
          )}
          {uploadType === 'split_vote' && (
            <SplitVoteForm
              agenda={agenda}
              jujuNum={jujuNum}
              toggleAgendaSelection={(v) =>
                setAgenda((prev) => (prev.includes(v) ? prev.filter((a) => a !== v) : [...prev, v]))
              }
              onChangeJujuNum={setJujuNum}
            />
          )}
          {uploadType === 'question' && (
            <QuestionForm
              questionTitle={questionTitle}
              questionContent={questionContent}
              jujuNum={jujuNum}
              onChangeTitle={setQuestionTitle}
              onChangeContent={setQuestionContent}
              onChangeJujuNum={setJujuNum}
            />
          )}
          {uploadType === 'proxy' && (
            <ProxyForm
              authenticated={authenticated}
              jujuNum={jujuNum}
              delegatedStocks={delegatedStocks}
              onAuthenticate={() => {
                alert('PASS 인증 완료 (모의)');
                setAuthenticated(true);
              }}
              onChangeJujuNum={setJujuNum}
              onChangeDelegatedStocks={setDelegatedStocks}
            />
          )}
          {uploadType === 'notarization' && (
            <NotarizationForm
              nationality={nationality}
              proxyName={proxyName}
              jujuNum={jujuNum}
              delegatedStocks={delegatedStocks}
              onChangeNation={setNationality}
              onChangeProxy={setProxyName}
              onChangeJujuNum={setJujuNum}
              onChangeDelegatedStocks={setDelegatedStocks}
            />
          )}

          <div className="form-section">
            <label className="form-label">파일 업로드</label>
            <div
              className="upload-box"
              onClick={() => document.getElementById('document-upload-input')?.click()}
            >
              <span className="upload-message">파일을 클릭하여 업로드</span>
              <div className="upload-subtext">PDF, JPG, PNG</div>
              <input
                id="document-upload-input"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setFile(f);
                }}
              />
            </div>
            {file && (
              <div className="uploaded-file-row">
                <span>업로드 파일: {file.name}</span>
                <button type="button" onClick={() => setFile(null)} className="remove-file-button">
                  삭제
                </button>
              </div>
            )}
          </div>

          {(uploadType !== 'proxy' || authenticated) && (
            <button type="submit" className="submit-button" disabled={submitting}>
              {submitting ? '제출 중...' : '제출하기'}
            </button>
          )}
        </form>
      </div>
    </div>
  );
};

export default DocumentUploadPage;
