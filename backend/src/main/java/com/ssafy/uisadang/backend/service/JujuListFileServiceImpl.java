package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.JujuListFile;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.dto.JujuListFileDto;
import com.ssafy.uisadang.backend.repository.JujuListFileRepository;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.MemberRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
// import com.ssafy.uisadang.backend.util.FileUtil; // 파일 처리 유틸리티가 있다면 주입

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class JujuListFileServiceImpl implements JujuListFileService {

    private final JujuListFileRepository jujuListFileRepository;
    private final MeetingRepository meetingRepository;
    private final MemberRepository memberRepository; // MemberRepository 의존성 추가
    // private final FileUtil fileUtil; // 파일 처리를 위한 유틸 클래스 (가정)

    @Override
    @Transactional
    public JujuListFileDto createJujuListFile(JujuListFileDto dto, Long submitterId, MultipartFile file) {
        // 1. 연관 엔티티 조회
        Member submitter = memberRepository.findById(submitterId)
                .orElseThrow(() -> new EntityNotFoundException("사용자를 찾을 수 없습니다. ID: " + submitterId));
        Meeting meeting = meetingRepository.findById(dto.getMeetingId())
                .orElseThrow(() -> new EntityNotFoundException("총회를 찾을 수 없습니다. ID: " + dto.getMeetingId()));

        // 2. DTO를 엔티티로 변환
        JujuListFile jujuListFile = convertToEntity(dto, meeting, submitter);

        // 3. 파일 처리 로직 (파일이 존재할 경우)
        if (file != null && !file.isEmpty()) {
            // 별도의 파일 처리 유틸리티를 사용하여 파일을 저장하고, 저장된 경로를 반환받는 로직
            // String originalFileName = file.getOriginalFilename();
            // String storedFilePath = fileUtil.upload(file, "juju-list-files");
            // jujuListFile.setFileName(originalFileName);
            // jujuListFile.setFilePath(storedFilePath);

            // 현재는 DTO에 담긴 파일 정보를 그대로 사용
            jujuListFile.setFileName(dto.getFileName());
            jujuListFile.setFilePath(dto.getFilePath());
        }

        // 4. 엔티티 저장
        JujuListFile savedFile = jujuListFileRepository.save(jujuListFile);

        // 5. 저장된 엔티티를 DTO로 변환하여 반환
        return convertToDto(savedFile);
    }

    @Override
    @Transactional(readOnly = true)
    public JujuListFileDto getJujuListFileById(Long id) {
        JujuListFile entity = jujuListFileRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("주주명부 파일을 찾을 수 없습니다. ID: " + id));
        return convertToDto(entity);
    }

    @Override
    @Transactional(readOnly = true)
    public List<JujuListFileDto> getJujuListFilesByMeetingId(Long meetingId) {
        // 총회 존재 여부 확인 로직 (선택 사항이지만 안정성을 높임)
        if (!meetingRepository.existsById(meetingId)) {
            throw new EntityNotFoundException("총회를 찾을 수 없습니다. ID: " + meetingId);
        }
        List<JujuListFile> entities = jujuListFileRepository.findByMeetingId(meetingId);
        return entities.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<JujuListFileDto> getJujuListFilesBySubmitterId(Long submitterId) {
        List<JujuListFile> entities = jujuListFileRepository.findBySubmitterId(submitterId);
        return entities.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteJujuListFile(Long id) {
        JujuListFile entity = jujuListFileRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("삭제할 주주명부 파일을 찾을 수 없습니다. ID: " + id));

        // 실제 파일 삭제 로직은 파일 서비스에 위임하는 것이 좋습니다.
        // if (entity.getFilePath() != null && !entity.getFilePath().isEmpty()) {
        //     fileUtil.delete(entity.getFilePath());
        // }

        jujuListFileRepository.deleteById(id);
    }

    // --- private 헬퍼 메서드 ---

    private JujuListFileDto convertToDto(JujuListFile entity) {
        Long submitterId = (entity.getSubmitter() != null) ? entity.getSubmitter().getId() : null;

        return JujuListFileDto.builder()
                .id(entity.getId())
                .meetingId(entity.getMeeting().getId())
                .submitterId(submitterId)
                .fileName(entity.getFileName())
                .filePath(entity.getFilePath())
                .build();
    }

    private JujuListFile convertToEntity(JujuListFileDto dto, Meeting meeting, Member submitter) {
        return JujuListFile.builder()
                .meeting(meeting)
                .submitter(submitter)
                .fileName(dto.getFileName())
                .filePath(dto.getFilePath())
                .build();
    }
}
