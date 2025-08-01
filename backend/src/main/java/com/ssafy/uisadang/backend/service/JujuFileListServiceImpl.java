package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.JujuListFile;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.dto.JujuListFileDto;
import com.ssafy.uisadang.backend.repository.JujuListFileRepository;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class JujuFileListServiceImpl implements JujuFileListService {

    private final JujuListFileRepository jujuListFileRepository;
    private final MeetingRepository meetingRepository;

    @Autowired
    public JujuFileListServiceImpl(JujuListFileRepository jujuListFileRepository,
                                   MeetingRepository meetingRepository) {
        this.jujuListFileRepository = jujuListFileRepository;
        this.meetingRepository = meetingRepository;
    }

    /**
     * ID로 JujuListFile 조회 후 DTO로 변환 반환
     */
    @Override
    public Optional<JujuListFileDto> findById(Long id) {
        return jujuListFileRepository.findById(id)
                .map(this::entityToDto);
    }

    /**
     * 모든 JujuListFile 조회 후 DTO 리스트로 변환 반환
     */
    @Override
    public List<JujuListFileDto> findAll() {
        return jujuListFileRepository.findAll()
                .stream()
                .map(this::entityToDto)
                .collect(Collectors.toList());
    }

    /**
     * JujuListFile 저장 (신규 또는 수정)
     * DTO 입력 받고, Entity 변환 후 저장, 다시 DTO 반환
     */
    @Override
    public JujuListFileDto save(JujuListFileDto dto) {
        Meeting meeting = null;
        if (dto.getMeetingId() != null) {
            meeting = meetingRepository.findById(dto.getMeetingId())
                    .orElseThrow(() -> new IllegalArgumentException("해당 ID의 총회를 찾을 수 없습니다: " + dto.getMeetingId()));
        }

        JujuListFile entity = dtoToEntity(dto);
        entity.setMeeting(meeting);

        JujuListFile saved = jujuListFileRepository.save(entity);
        return entityToDto(saved);
    }

    /**
     * ID로 JujuListFile 삭제
     */
    @Override
    public void deleteById(Long id) {
        if (!jujuListFileRepository.existsById(id)) {
            throw new IllegalArgumentException("해당 ID의 주주명부 파일이 없습니다: " + id);
        }
        jujuListFileRepository.deleteById(id);
    }

    /**
     * meetingId(총회 ID)로 JujuListFile 리스트 조회 후 DTO 리스트로 반환
     */
    @Override
    public List<JujuListFileDto> findByMeetingId(Long meetingId) {
        meetingRepository.findById(meetingId)
                .orElseThrow(() -> new IllegalArgumentException("해당 ID의 총회를 찾을 수 없습니다: " + meetingId));
        List<JujuListFile> entities = jujuListFileRepository.findByMeetingId(meetingId);

        return entities.stream()
                .map(this::entityToDto)
                .collect(Collectors.toList());
    }

    // --- Helper Methods ---

    /**
     * Entity -> DTO 변환
     */
    private JujuListFileDto entityToDto(JujuListFile entity) {
        Long meetingId = entity.getMeeting() != null ? entity.getMeeting().getId() : null;

        return JujuListFileDto.builder()
                .id(entity.getId())
                .meetingId(meetingId)
                .registrantId(entity.getRegistrantId())
                .fileName(entity.getFileName())
                .filePath(entity.getFilePath())
                .build();
    }

    /**
     * DTO -> Entity 변환
     */
    private JujuListFile dtoToEntity(JujuListFileDto dto) {
        JujuListFile entity = new JujuListFile();
        entity.setId(dto.getId());
        entity.setRegistrantId(dto.getRegistrantId());
        entity.setFileName(dto.getFileName());
        entity.setFilePath(dto.getFilePath());
        // Meeting은 save() 호출 전 별도 세팅
        return entity;
    }
}
