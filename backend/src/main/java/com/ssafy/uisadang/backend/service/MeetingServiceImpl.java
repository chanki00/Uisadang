package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.MeetingStatus;
import com.ssafy.uisadang.backend.dto.MeetingDto;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
@RequiredArgsConstructor
public class MeetingServiceImpl implements MeetingService {

    private final MeetingRepository meetingRepository;



    @Override
    public MeetingDto createMeeting(MeetingDto dto) {
        Meeting entity = toEntity(dto);
        Meeting saved = meetingRepository.save(entity);
        return toDto(saved);
    }

    @Override
    public MeetingDto getMeeting(Long meetingId) {
        Meeting meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new EntityNotFoundException("총회를 찾지 못했습니다."));
        return toDto(meeting);
    }

    @Override
    public List<MeetingDto> getAllMeetings() {
        return meetingRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public MeetingDto updateMeeting(MeetingDto dto) {
        if (dto.getId() == null) {
            throw new IllegalArgumentException("ID를 입력하세요");
        }
        Meeting entity = toEntity(dto);
        Meeting saved = meetingRepository.save(entity);
        return toDto(saved);
    }

    @Override
    public void deleteMeeting(Long meetingId) {
        meetingRepository.deleteById(meetingId);
    }

    @Override
    public List<MeetingDto> getMeetingsByStatus(MeetingStatus status) {
        // 1. 파라미터로 받은 MeetingStatus enum을 Repository에 그대로 전달합니다.
        List<Meeting> meetings = meetingRepository.findByStatus(status);

        // 2. 조회된 엔티티 목록을 DTO 목록으로 변환하여 반환합니다.
        return meetings.stream()
                .map(this::toDto) // 엔티티를 DTO로 변환하는 헬퍼 메소드 사용
                .collect(Collectors.toList());
    }

    // 이 코드만 클래스 내부에 추가하세요
    @Override
    public List<MeetingDto> getMeetingsByHostId(Long hostId) {
        // 1. Repository에 추가한 findByHostId 메서드를 호출하여 회의 목록을 조회합니다.
        List<Meeting> meetings = meetingRepository.findByHostId(hostId);

        // 2. 조회된 엔티티 목록을 DTO 목록으로 변환하여 반환합니다.
        return meetings.stream()
                .map(this::toDto) // 기존에 구현된 toDto 헬퍼 메서드 재사용
                .collect(Collectors.toList());
    }

    private MeetingDto toDto(Meeting entity) {
        if (entity == null) return null;
        return MeetingDto.builder()
                .id(entity.getId())
                .title(entity.getTitle())
                .companyName(entity.getCompanyName())
                .description(entity.getDescription())
                .isOffline(entity.getIsOffline())
                .location(entity.getLocation())
                .isPublic(entity.getIsPublic())
                .status(entity.getStatus())
                .totalStocks(entity.getTotalStocks())
                .videoUrl(entity.getVideoUrl())
                .hostId(entity.getHostId())
                .datetime(entity.getDatetime())
                .build();
    }

    private Meeting toEntity(MeetingDto dto) {
        if (dto == null) return null;
        return Meeting.builder()
                .id(dto.getId())
                .title(dto.getTitle())
                .companyName(dto.getCompanyName())
                .description(dto.getDescription())
                .isOffline(dto.getIsOffline())
                .location(dto.getLocation())
                .isPublic(dto.getIsPublic())
                .status(dto.getStatus())
                .totalStocks(dto.getTotalStocks())
                .videoUrl(dto.getVideoUrl())
                .hostId(dto.getHostId())
                .datetime(dto.getDatetime())
                .build();
    }
}
