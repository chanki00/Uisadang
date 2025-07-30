package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.dto.MeetingDto;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class MeetingServiceImpl implements MeetingService {

    private final MeetingRepository meetingRepository;

    public MeetingServiceImpl(MeetingRepository meetingRepository) {
        this.meetingRepository = meetingRepository;
    }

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
        if (dto.getMeetingId() == null) {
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
    public List<MeetingDto> getUpcomingMeetings(int count) {
        LocalDateTime now = LocalDateTime.now();
        List<Meeting> meetings = meetingRepository
                .findByDatetimeAfterOrderByDatetimeAsc(now, org.springframework.data.domain.PageRequest.of(0, count));
        return meetings.stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    private MeetingDto toDto(Meeting entity) {
        if (entity == null) return null;
        return MeetingDto.builder()
                .meetingId(entity.getMeetingId())
                .title(entity.getTitle())
                .companyName(entity.getCompanyName())
                .description(entity.getDescription())
                .isOffline(entity.getIsOffline())
                .location(entity.getLocation())
                .isPublic(entity.getIsPublic())
                .status(entity.getStatus())
                .totalIssuedShares(entity.getTotalIssuedShares())
                .resultVideoUrl(entity.getResultVideoUrl())
                .hostId(entity.getHostId())
                .datetime(entity.getDatetime())
                .build();
    }

    private Meeting toEntity(MeetingDto dto) {
        if (dto == null) return null;
        return Meeting.builder()
                .meetingId(dto.getMeetingId())
                .title(dto.getTitle())
                .companyName(dto.getCompanyName())
                .description(dto.getDescription())
                .isOffline(dto.getIsOffline())
                .location(dto.getLocation())
                .isPublic(dto.getIsPublic())
                .status(dto.getStatus())
                .totalIssuedShares(dto.getTotalIssuedShares())
                .resultVideoUrl(dto.getResultVideoUrl())
                .hostId(dto.getHostId())
                .datetime(dto.getDatetime())
                .build();
    }
}
