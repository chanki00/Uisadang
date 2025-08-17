import React from "react";
import Modal from "../../Modal_vote";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import "./VoteResult.css";

interface VoteResultModalProps {
  title: string;
  voteStats: {
    찬성: number;
    반대: number;
    기권: number;
    total: number;
  };
  detail: {
    totalShares: number;
    participationRate: number;
    quorumType: string;
    voteEndTime: string;
  };
  onClose: () => void;
  onReportClick: () => void;
}

const COLORS = ["#4CAF50", "#F44336", "#9E9E9E"]; // 찬성-초록, 반대-빨강, 기권-회색

const VoteResult: React.FC<VoteResultModalProps> = ({
  title,
  voteStats,
  detail,
  onClose,
  onReportClick,
}) => {
  const chartData = [
    { name: "찬성", value: voteStats.찬성 },
    { name: "반대", value: voteStats.반대 },
    { name: "기권", value: voteStats.기권 },
  ];

  return (
    <Modal onClose={onClose} className="modal-large">
      <div className="vote-result-modal">
        <div className="vote-result-header">
          <h3>{title}</h3>
          <span className="vote-result-badge">가결</span>
        </div>

        <div className="vote-result-chart">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={({ name, percent=0 }) =>
                  `${name} ${(percent * 100).toFixed(1)}%`
                }
              >
                {chartData.map((entry, index) => (
                  <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="vote-detail">
          <div className="vote-detail-item">
            <span>총 투표 수:</span>
            <strong>{detail.totalShares.toLocaleString()}표</strong>
          </div>
          <div className="vote-detail-item">
            <span>참여율:</span>
            <strong>{detail.participationRate}%</strong>
          </div>
          <div className="vote-detail-item">
            <span>의결 기준:</span>
            <strong>{detail.quorumType}</strong>
          </div>
          <div className="vote-detail-item">
            <span>투표 종료 시간:</span>
            <strong>{detail.voteEndTime}</strong>
          </div>
        </div>

        <div className="vote-result-footer">
          <button className="btn-secondary" onClick={onReportClick}>
            상세 보고서
          </button>
          <button className="btn-primary" onClick={onClose}>
            확인
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default VoteResult;
