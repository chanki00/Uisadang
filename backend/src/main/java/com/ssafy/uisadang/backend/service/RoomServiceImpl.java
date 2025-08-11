//package com.ssafy.uisadang.backend.service;
//
//import io.livekit.server.AccessToken;
//import io.livekit.server.RoomJoin;
//import io.livekit.server.RoomName;
//import com.ssafy.uisadang.backend.domain.Meeting;
//import com.ssafy.uisadang.backend.domain.Member;
//import com.ssafy.uisadang.backend.dto.JoinInfoResponseDto;
//import com.ssafy.uisadang.backend.repository.MeetingRepository;
//import com.ssafy.uisadang.backend.repository.MemberRepository;
//import jakarta.persistence.EntityNotFoundException;
//import lombok.RequiredArgsConstructor;
//import org.springframework.beans.factory.annotation.Value;
//import org.springframework.security.access.AccessDeniedException;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//@Service
//@RequiredArgsConstructor
//public class RoomServiceImpl implements RoomService {
//
//    // DB의 'meeting' 테이블과 상호작용하는 것은 기존의 MeetingRepository 입니다.
//    private final MeetingRepository meetingRepository;
//    private final MemberRepository memberRepository;
//
//    @Value("${livekit.api.key}")
//    private String livekitApiKey;
//
//    @Value("${livekit.api.secret}")
//    private String livekitApiSecret;
//
//    @Override
//    @Transactional(readOnly = true)
//    public JoinInfoResponseDto getJoinInfo(Long roomId, Long userId) {
//        Member member = memberRepository.findById(userId)
//                .orElseThrow(() -> new EntityNotFoundException("사용자를 찾을 수 없습니다."));
//
//        // [수정] roomId로 방(Meeting) 정보를 찾기 위해 meetingRepository를 사용합니다.
//        Meeting room = meetingRepository.findById(roomId)
//                .orElseThrow(() -> new EntityNotFoundException("방(회의)을 찾을 수 없습니다. ID: " + roomId));
//
//        if (!isUserAuthorizedForRoom(member, room)) {
//            throw new AccessDeniedException("이 방에 참여할 권한이 없습니다.");
//        }
//
//        String participantIdentity = member.getRole().equals("ADMIN") ? "admin-" + member.getId() : "user-" + member.getId();
//
//        // [수정] LiveKit의 AccessToken 클래스를 사용하여 객체를 생성합니다.
//        AccessToken token = new AccessToken(livekitApiKey, livekitApiSecret);
//        token.setName(member.getName());
//        token.setIdentity(participantIdentity);
//        token.addGrants(new RoomJoin(true), new RoomName(room.getTitle()));
//
//        String livekitJwt = token.toJwt();
//
//        return JoinInfoResponseDto.builder()
//                .roomId(room.getId())
//                .roomName(room.getTitle())
//                .userId(member.getId())
//                .displayName(member.getName())
//                .userType(String.valueOf(member.getRole()))
//                .livekitToken(livekitJwt)
//                .participantIdentity(participantIdentity)
//                .build();
//    }
//
//    // 파라미터의 Meeting 타입은 그대로 유지합니다.
//    private boolean isUserAuthorizedForRoom(Member member, Meeting room) {
//        // TODO: 실제 권한 확인 로직 구현
//        return true;
//    }
//}
