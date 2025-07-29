package com.ssafy.uisadang.backend.GeneralMeeting.serviceimpl;

import com.ssafy.uisadang.backend.GeneralMeeting.dto.GeneralMeetingDTO;
import com.ssafy.uisadang.backend.GeneralMeeting.entity.GeneralMeetingEntity;
import com.ssafy.uisadang.backend.GeneralMeeting.repository.GeneralMeetingRepository;
import com.ssafy.uisadang.backend.GeneralMeeting.service.GeneralMeetingService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class GeneralMeetingServiceImpl implements GeneralMeetingService {

    private final GeneralMeetingRepository generalMeetingRepository;

    public GeneralMeetingServiceImpl(GeneralMeetingRepository generalMeetingRepository) {
        this.generalMeetingRepository = generalMeetingRepository;
    }

    @Override
    public GeneralMeetingDTO createGeneralMeeting(GeneralMeetingDTO dto) {
        GeneralMeetingEntity entity = toEntity(dto);
        GeneralMeetingEntity saved = generalMeetingRepository.save(entity);
        return toDto(saved);
    }

    @Override
    public GeneralMeetingDTO getGeneralMeeting(Long generalMeetingId) {
        GeneralMeetingEntity meeting = generalMeetingRepository.findById(generalMeetingId)
                .orElseThrow(() -> new EntityNotFoundException("총회를 찾지 못했습니다."));
        return toDto(meeting);
    }

    @Override
    public List<GeneralMeetingDTO> getAllGeneralMeetings() {
        return generalMeetingRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public GeneralMeetingDTO updateGeneralMeeting(GeneralMeetingDTO dto) {
        if (dto.getGeneralMeetingId() == null) {
            throw new IllegalArgumentException("ID를 입력하세요");
        }
        GeneralMeetingEntity entity = toEntity(dto);
        GeneralMeetingEntity saved = generalMeetingRepository.save(entity);
        return toDto(saved);
    }

    @Override
    public void deleteGeneralMeeting(Long generalMeetingId) {
        generalMeetingRepository.deleteById(generalMeetingId);
    }

    @Override
    public List<GeneralMeetingDTO> getUpcomingGeneralMeetings(int count) {
        LocalDateTime now = LocalDateTime.now();
        List<GeneralMeetingEntity> meetings = generalMeetingRepository
                .findByDatetimeAfterOrderByDatetimeAsc(now, org.springframework.data.domain.PageRequest.of(0, count));
        return meetings.stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    private GeneralMeetingDTO toDto(GeneralMeetingEntity entity) {
        if (entity == null) return null;
        return GeneralMeetingDTO.builder()
                .generalMeetingId(entity.getGeneralMeetingId())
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

    private GeneralMeetingEntity toEntity(GeneralMeetingDTO dto) {
        if (dto == null) return null;
        return GeneralMeetingEntity.builder()
                .generalMeetingId(dto.getGeneralMeetingId())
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
