package com.ssafy.uisadang.backend.ai.service;

import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.*; // Aggregation 관련 클래스들
import org.springframework.data.mongodb.core.query.Criteria;
import static org.springframework.data.mongodb.core.aggregation.Aggregation.*; // match, group 등 사용을 위함


import com.ssafy.uisadang.backend.ai.domain.MeetingLog;
import com.ssafy.uisadang.backend.ai.dto.ParticipantCountDto;
import com.ssafy.uisadang.backend.ai.dto.WebhookPayloadDto;
import com.ssafy.uisadang.backend.ai.repository.MeetingLogRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList; // ArrayList를 직접 임포트하여 new ArrayList() 사용
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class WebhookLogServiceImpl implements WebhookLogService {

    private final MeetingLogRepository meetingLogRepository;
    private static final Logger logger = LoggerFactory.getLogger(WebhookLogServiceImpl.class);
    private final MongoTemplate mongoTemplate;

    @Override
    public void processAndSaveWebhook(WebhookPayloadDto payload) {
        if (payload.getRoom() == null || payload.getRoom().getName() == null) {
            logger.warn("Room 정보가 없는 웹훅 페이로드는 처리할 수 없습니다.");
            return;
        }

        String roomName = payload.getRoom().getName().trim().replace(" ", "_");

        MeetingLog meetingLog = meetingLogRepository.findByRoomName(roomName)
                .orElseGet(() -> {
                    MeetingLog newLog = new MeetingLog();
                    newLog.setRoomName(roomName);
                    newLog.setParticipants(new ArrayList<>()); // new ArrayList<>() 사용
                    newLog.setEventTimeline(new ArrayList<>()); // new ArrayList<>() 사용
                    return newLog;
                });

        String participantId = Optional.ofNullable(payload.getParticipant())
                .map(WebhookPayloadDto.ParticipantDto::getIdentity)
                .orElse("N/A");

        long createdAtSeconds;
        try {
            createdAtSeconds = Long.parseLong(payload.getCreatedAt());
        } catch (NumberFormatException e) {
            logger.error("Invalid createdAt format: {}. Using current timestamp.", payload.getCreatedAt(), e);
            createdAtSeconds = Instant.now().getEpochSecond();
        }

        final long finalCreatedAtSeconds = createdAtSeconds;

        switch (payload.getEvent()) {
            case "room_started":
            case "room_created":
                logger.info("[회의 시작] 새로운 회의록을 생성하고 시작 시간을 기록합니다. 회의명: '{}'", roomName);
                if (meetingLog.getCreatedAt() == null) {
                    meetingLog.setCreatedAt(createdAtSeconds);
                    meetingLog.setStatus("진행중");
                }
                break;

            case "room_finished":
                logger.info("[회의 종료] 회의가 종료되었습니다. 회의명: '{}'", roomName);
                meetingLog.setFinishedAt(createdAtSeconds);
                meetingLog.setStatus("종료");
                break;

            case "participant_joined":
                // logger.info("[참석자 입장] '{}'님이 '{}' 회의에 입장했습니다.", participantId, roomName);
                MeetingLog.ParticipantHistory newParticipant = MeetingLog.ParticipantHistory.builder()
                        .identity(participantId)
                        .joinedAt(createdAtSeconds)
                        .leftAt(null)
                        .build();
                meetingLog.getParticipants().add(newParticipant);
                break;

            case "participant_left":
                // logger.info("[참석자 퇴장] '{}'님이 '{}' 회의에서 퇴장했습니다.", participantId, roomName);
                meetingLog.getParticipants().stream()
                        .filter(p -> p.getIdentity().equals(participantId) && p.getLeftAt() == null)
                        .findFirst()
                        .ifPresent(p -> p.setLeftAt(finalCreatedAtSeconds));
                break;

            case "track_published":
            case "track_unpublished":
                // logger.debug("[이벤트 발생] 이벤트: '{}', 발표자: '{}', 회의명: '{}'", payload.getEvent(), participantId, roomName);
                String trackSource = Optional.ofNullable(payload.getTrack())
                        .map(WebhookPayloadDto.TrackDto::getSource)
                        .orElse("UNKNOWN");

                // 이벤트 및 트랙 소스를 한글로 매핑
                String koreanEvent = mapEventToKorean(payload.getEvent());
                String koreanTrackSource = mapTrackSourceToKorean(trackSource);

                MeetingLog.EventDetail event = MeetingLog.EventDetail.builder()
                        .event(koreanEvent) // 한글 이벤트 사용
                        .participantIdentity(participantId)
                        .trackSource(koreanTrackSource) // 한글 트랙 소스 사용
                        .timestamp(createdAtSeconds)
                        .build();
                meetingLog.getEventTimeline().add(event);
                break;

            default:
                logger.info("[기타 이벤트] '{}' 이벤트는 처리하지 않습니다. 회의명: '{}'", payload.getEvent(), roomName);
                break;
        }

        meetingLogRepository.save(meetingLog);
    }

    // --- 새로운 메서드 구현 ---
    @Override
    public ParticipantCountDto getParticipantCounts(String roomName) {
        // 1. Aggregation 파이프라인 정의 (검증된 네이티브 쿼리와 동일한 로직)

        System.out.println(roomName);
        Aggregation aggregation = newAggregation(
                // 1-1. 특정 roomName을 가진 문서만 필터링
                match(Criteria.where("roomName").is(roomName)),

                // 1-2. participants 배열을 개별 문서로 분리
                unwind("participants"),

                // 1-3. participant의 identity로 그룹화하여 유니크한 identity만 추출
                group("participants.identity"),

                // 1-4. 전체 유니크 identity를 대상으로 다시 그룹화하여 카운트
                group()
                        .count().as("totalParticipantCount")
                        .sum(
                                ConditionalOperators.when(Criteria.where("_id").regex("\\(admin|\\(user"))
                                        .then(1)
                                        .otherwise(0)
                        ).as("authenticatedParticipantCount"),

                // 1-5. 최종 결과 필드를 DTO의 필드명과 일치시키고, 비인증 사용자 수 계산
                project("totalParticipantCount", "authenticatedParticipantCount")
                        .andExpression("totalParticipantCount - authenticatedParticipantCount").as("unauthenticatedParticipantCount")
                        .andExclude("_id")
        );

        // 2. Aggregation 실행
        AggregationResults<ParticipantCountDto> results = mongoTemplate.aggregate(
                aggregation, "meetingLogs", ParticipantCountDto.class
        );

        // 3. 결과 반환
        ParticipantCountDto result = results.getUniqueMappedResult();
        if (result != null) {
            return result; // 결과가 있으면 그대로 반환
        } else {
            // 해당 roomName의 로그가 없거나 참여자가 한 명도 없는 경우
            // 모든 값이 0인 DTO를 생성하여 반환
            return new ParticipantCountDto(0, 0, 0);
        }
    }


    // --- 새로운 매핑 메서드 추가 ---

    private String mapEventToKorean(String event) {
        return switch (event) {
            case "track_published" -> "트랙 게시";
            case "track_unpublished" -> "트랙 게시 중지";
            case "room_started" -> "회의 시작";
            case "room_finished" -> "회의 종료";
            case "participant_joined" -> "참가자 입장";
            case "participant_left" -> "참가자 퇴장";
            default -> event; // 매핑되지 않는 이벤트는 원본 영어명 사용
        };
    }

    private String mapTrackSourceToKorean(String source) {
        return switch (source) {
            case "MICROPHONE" -> "마이크";
            case "CAMERA" -> "카메라";
            case "SCREEN_SHARE" -> "화면 공유";
            case "UNKNOWN" -> "알 수 없음";
            default -> source; // 매핑되지 않는 소스는 원본 영어명 사용
        };
    }
}
