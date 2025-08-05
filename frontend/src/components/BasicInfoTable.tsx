// // components/BasicInfoTable.tsx
// import React from 'react';
// import { BasicInfo } from '../types/';
// import './BasicInfoTable.css';
//
// interface BasicInfoTableProps {
//     info: BasicInfo;
// }
//
// const BasicInfoTable: React.FC<BasicInfoTableProps> = ({ info }) => {
//     return (
//         <section className="basic-info">
//             <div className="section-header">
//                 <h3>기본 정보</h3>
//                 <div className="action-buttons">
//                     <button>불통일 행사 신청</button>
//                     <button>전자 위임장 제출</button>
//                 </div>
//             </div>
//             <table className="info-table">
//                 <tbody>
//                 <tr>
//                     <th>주총회일</th>
//                     <td>{info.meetingDate}</td>
//                     <th>시장구분</th>
//                     <td>{info.marketType}</td>
//                 </tr>
//                 <tr>
//                     <th>기준일</th>
//                     <td>{info.recordDate}</td>
//                     <th>명의개서 대행기관</th>
//                     <td>{info.agency}</td>
//                 </tr>
//                 <tr>
//                     <th>주총 구분</th>
//                     <td>{info.meetingType}</td>
//                     <th>전자투표 기간</th>
//                     <td>{info.votePeriod}</td>
//                 </tr>
//                 <tr>
//                     <th>결산월</th>
//                     <td>{info.closingMonth}</td>
//                     <th>전자위임 기간</th>
//                     <td>{info.proxyPeriod}</td>
//                 </tr>
//                 </tbody>
//             </table>
//         </section>
//     );
// };
//
// export default BasicInfoTable;
