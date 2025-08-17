import React, { useMemo } from "react";
import Modal from "../../Modal_vote";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import "./VoteResult.css";

interface VoteResultModalProps {
  title: string;
  voteStats: {
    찬성: number;
    반대: number;
    기권: number;
    total: number; // = 찬성+반대+기권
  };
  detail: {
    totalShares: number;       // 총 의결 주식수(= 총발행 또는 의결권 총수)
    participationRate: number; // 출석률(%)
    quorumType: string;        // "보통결의" | "특별결의"
    voteEndTime: string;
  };
  onClose: () => void;
}

const COLORS = ["#4CAF50", "#F44336", "#9E9E9E"]; // 찬성-초록, 반대-빨강, 기권-회색

const VoteResult: React.FC<VoteResultModalProps> = ({
                                                      title,
                                                      voteStats,
                                                      detail,
                                                      onClose,
                                                    }) => {
  const chartData = [
    { name: "찬성", value: voteStats.찬성 },
    { name: "반대", value: voteStats.반대 },
    { name: "기권", value: voteStats.기권 },
  ];

  // ✅ 가결/부결 판정(간이 로직: 한국 상법 기준의 핵심 요건만 반영)
  const badge = useMemo(() => {
    const presentRate = Number(detail.participationRate) || 0;
    const yes = Number(voteStats.찬성) || 0;
    const no  = Number(voteStats.반대) || 0;
    const base = yes + no;
    const yesRatio = base > 0 ? yes / base : 0;

    if (detail.quorumType === "특별결의") {
      const meetPresence = presentRate >= 33.3; // 출석 ≥ 1/3
      const meetYes      = yesRatio >= 2 / 3;   // 찬성 ≥ 2/3
      return meetPresence && meetYes ? "가결" : "부결";
    }
    // 보통결의
    const meetPresence = presentRate >= 25;  // 출석 ≥ 1/4
    const meetYes      = yesRatio >= 0.5;    // 찬성 ≥ 과반
    return meetPresence && meetYes ? "가결" : "부결";
  }, [detail.participationRate, detail.quorumType, voteStats.찬성, voteStats.반대]);

  return (
      <Modal onClose={onClose} className="modal-large">
        <div className="vote-result-modal">
          <div className="vote-result-header">
            <h3>{title}</h3>
            <span className={`vote-result-badge ${badge === "가결" ? "passed" : "failed"}`}>
            {badge}
          </span>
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
                    label={({ name, percent = 0 }) => `${name} ${(percent * 100).toFixed(1)}%`}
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
              <span>총 의결 주식수:</span>
              <strong>{detail.totalShares.toLocaleString()}주</strong>
            </div>
            <div className="vote-detail-item">
              <span>총 투표 수(집계):</span>
              <strong>{voteStats.total.toLocaleString()}주</strong>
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
            <button className="btn-primary" onClick={onClose}>확인</button>
          </div>
        </div>
      </Modal>
  );
};

export default VoteResult;
