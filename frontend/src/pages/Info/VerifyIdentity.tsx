import React, {useState} from 'react';
import '../../styles/VerifyIdentity.css';

const VerifyIdentity: React.FC = () => {
    const [shareholderType, setShareholderType] = useState<'개인' | '법인'>('개인');
    const [shareholderId, setShareholderId] = useState('');
    const userName = '홍길동'; // 실제 로그인 정보에서 불러오도록 연동 가능

    return (
        <>
            <div className="verify-container">
                <div className="verify-header">
                    <div className="icon">✅</div>
                    <h2>본인 인증</h2>
                    <p>총회에 참여하려면 본인 인증이 필요합니다.</p>
                    <p className="subnote">※ 입력하신 정보는 암호화되어 처리되며, 인증 후 서버에 저장되지 않습니다.</p>
                </div>

                <form className="verify-form">
                    <div className="form-section">
                        <label>주주 유형</label>
                        <div className="radio-group">
                            <label>
                                <input
                                    type="radio"
                                    value="개인"
                                    checked={shareholderType === '개인'}
                                    onChange={() => setShareholderType('개인')}
                                />
                                개인 주주
                            </label>
                            <label>
                                <input
                                    type="radio"
                                    value="법인"
                                    checked={shareholderType === '법인'}
                                    onChange={() => setShareholderType('법인')}
                                />
                                법인 주주
                            </label>
                        </div>
                    </div>

                    <div className="form-section">
                        <label>성명</label>
                        <input type="text" value={userName} readOnly className="readonly"/>
                        <small>소셜 로그인으로 자동입력, 수정 불가</small>
                    </div>

                    <div className="form-section">
                        <label>주주번호</label>
                        <input
                            type="text"
                            placeholder="주주번호를 입력하세요"
                            value={shareholderId}
                            onChange={(e) => setShareholderId(e.target.value)}
                        />
                    </div>
                    <div>
                        <button
                            className="verify-button"
                            type="submit"
                            disabled={!shareholderId.trim()}
                        >
                            인증하기
                        </button>
                        <p className="content">※ 주주번호를 입력하면 인증버튼이 활성화됩니다.</p>
                    </div>
                    
                </form>
            </div>

            <div className="security-info">
                <h3>보안 안내</h3>
                <p>✅ 주주번호는 암호화하여 전송됩니다</p>
                <p>✅ 인증 정보는 확인 후 즉시 폐기됩니다</p>
                <p>✅ 인증 실패 시 일정 시간 후 재시도 가능합니다</p>
            </div>
        </>
    );
};

export default VerifyIdentity;