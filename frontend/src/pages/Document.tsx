import React from 'react';
import '../styles/Documents.css'; // 스타일은 여기에

const Document: React.FC = () => {
    return (
        <div className="document-card">
            <h3 className="card-title">서류 유형 선택</h3>

            <div className="form-section">
                <label htmlFor="docType" className="form-label">서류 유형</label>
                <select id="docType" className="form-select" defaultValue="">
                    <option value="" disabled>서류 유형을 선택해주세요</option>
                    <option value="proxy">위임장</option>
                    <option value="id">신분증</option>
                    <option value="ownership">주주확인서</option>
                </select>
            </div>

            <div className="upload-box disabled">
                <p className="upload-message">서류 유형을 선택하면 업로드 영역이 표시됩니다</p>
                <p className="upload-subtext">PDF, JPG, PNG 파일 (최대 10MB)</p>
            </div>

            <div className="button-group">
                <button className="submit-button" disabled>📤 제출하기</button>
                <button className="cancel-button">✖ 취소</button>
            </div>
        </div>
    );
};

export default Document;
