package com.ssafy.uisadang.backend.ai.service;

import com.ssafy.uisadang.backend.ai.domain.MeetingLog;
import com.ssafy.uisadang.backend.ai.dto.WebhookPayloadDto; // WebhookPayloadDto 임포트
import com.ssafy.uisadang.backend.ai.repository.MeetingLogRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.Instant; // Instant 클래스 임포트
import java.util.Optional; // Optional 임포트

@Service
@RequiredArgsConstructor
public class WebhookLogServiceImpl implements WebhookLogService {

    private final MeetingLogRepository meetingLogRepository;
    private static final Logger logger = LoggerFactory.getLogger(WebhookLogServiceImpl.class);

    @Override
    public void processAndSaveWebhook(WebhookPayloadDto payload) { // DTO 타입 변경
        if (payload.getRoom() == null || payload.getRoom().getName() == null) {
            logger.warn("Room 정보가 없는 웹훅 페이로드는 처리할 수 없습니다.");
            return;
        }

        String roomName = payload.getRoom().getName();

        // roomName으로 회의 로그를 찾거나, 없으면 새로 생성합니다 (Upsert 로직).
        // 방이름은 유니크함이 보장되어 있으므로 findByRoomName 사용
        MeetingLog meetingLog = meetingLogRepository.findByRoomName(roomName)
                .orElseGet(() -> {
                    MeetingLog newLog = new MeetingLog();
                    newLog.setRoomName(roomName);
                    // MongoDB에 MeetingLog를 처음 저장할 때 빈 리스트로 초기화하여 NPE 방지
                    newLog.setParticipants(new java.util.ArrayList<>());
                    newLog.setEventTimeline(new java.util.ArrayList<>());
                    return newLog;
                });

        // 페이로드에서 참가자 ID를 안전하게 추출합니다.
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

        // 람다에서 사용할 effectively final 변수
        final long finalCreatedAtSeconds = createdAtSeconds; // 새로 선언된 final 변수에 값 복사


        // 이벤트 종류에 따라 도큐먼트를 업데이트합니다.
        switch (payload.getEvent()) {
            case "room_started": // room_created 대신 room_started 이벤트가 사용될 수 있음
            case "room_created":
                // 회의록이 처음 생성될 때 시작 시간과 상태를 기록합니다.
                logger.info("[회의 시작] 새로운 회의록을 생성하고 시작 시간을 기록합니다. 회의명: '{}'", roomName);
                if (meetingLog.getCreatedAt() == null) { // 첫 생성일 경우에만 기록
                    meetingLog.setCreatedAt(createdAtSeconds);
                    meetingLog.setStatus("진행중");
                }
                break;

            case "room_finished":
                // 회의가 종료되면 종료 시간과 상태를 업데이트합니다.
                logger.info("[회의 종료] 회의가 종료되었습니다. 회의명: '{}'", roomName);
                meetingLog.setFinishedAt(createdAtSeconds);
                meetingLog.setStatus("종료");
                break;

            case "participant_joined":
                // 새로운 참가자가 입장하면 participants 리스트에 추가합니다.
                logger.info("[참석자 입장] '{}'님이 '{}' 회의에 입장했습니다.", participantId, roomName);
                MeetingLog.ParticipantHistory newParticipant = MeetingLog.ParticipantHistory.builder()
                        .identity(participantId)
                        .joinedAt(createdAtSeconds)
                        .leftAt(null) // 입장 시에는 퇴장 시간 null
                        .build();
                meetingLog.getParticipants().add(newParticipant);
                break;

            case "participant_left":
                // 참가자가 퇴장하면, 해당 참가자를 찾아 퇴장 시간을 기록합니다.
                // (동일 인물이 재입장/퇴장하는 경우를 대비해, 퇴장 시간이 기록되지 않은 가장 최근 기록을 찾습니다.)
                logger.info("[참석자 퇴장] '{}'님이 '{}' 회의에서 퇴장했습니다.", participantId, roomName);
                meetingLog.getParticipants().stream()
                        .filter(p -> p.getIdentity().equals(participantId) && p.getLeftAt() == null)
                        .findFirst()
                        .ifPresent(p -> p.setLeftAt(finalCreatedAtSeconds));
                break;

            case "track_published":
            case "track_unpublished":
                // 발언 시작/종료, 화면 공유 시작/종료 등의 이벤트를 타임라인에 기록합니다.
                // 이 이벤트들은 매우 빈번할 수 있으므로, 로그 레벨을 DEBUG로 유지하는 것을 권장합니다.
                logger.debug("[이벤트 발생] 이벤트: '{}', 발표자: '{}', 회의명: '{}'", payload.getEvent(), participantId, roomName);
                String trackSource = Optional.ofNullable(payload.getTrack())
                        .map(WebhookPayloadDto.TrackDto::getSource)
                        .orElse("UNKNOWN");

                MeetingLog.EventDetail event = MeetingLog.EventDetail.builder()
                        .event(payload.getEvent())
                        .participantIdentity(participantId)
                        .trackSource(trackSource)
                        .timestamp(createdAtSeconds)
                        .build();
                meetingLog.getEventTimeline().add(event);
                break;

            // 그 외 보고서 작성에 직접적으로 필요하지 않은 이벤트들은 무시합니다.
            default:
                logger.info("[기타 이벤트] '{}' 이벤트는 처리하지 않습니다. 회의명: '{}'", payload.getEvent(), roomName);
                break;
        }

        // 변경된 meetingLog 도큐먼트를 데이터베이스에 저장(save)합니다.
        // ID가 이미 존재하면 업데이트(update), 없으면 삽입(insert)됩니다.
        meetingLogRepository.save(meetingLog);
    }
}
