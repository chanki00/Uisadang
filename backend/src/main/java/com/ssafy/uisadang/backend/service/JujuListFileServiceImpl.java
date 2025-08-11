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
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
// import org.springframework.web.multipart.MultipartFile; // 더 이상 필요 없으므로 제거

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class JujuListFileServiceImpl implements JujuListFileService {

    private final JujuListFileRepository jujuListFileRepository;
    private final MeetingRepository meetingRepository;
    private final MemberRepository memberRepository;

    @Override
    @Transactional
    public JujuListFileDto createJujuListFile(JujuListFileDto dto, Long submitterId) {
        // 1. 연관 엔티티 조회
        Member submitter = memberRepository.findById(submitterId)
                .orElseThrow(() -> new EntityNotFoundException("사용자를 찾을 수 없습니다. ID: " + submitterId));
        Meeting meeting = meetingRepository.findById(dto.getMeetingId())
                .orElseThrow(() -> new EntityNotFoundException("총회를 찾을 수 없습니다. ID: " + dto.getMeetingId()));

        // 2. DTO를 엔티티로 변환 (파일 정보는 DTO에 이미 담겨 있음)
        JujuListFile jujuListFile = convertToEntity(dto, meeting, submitter);

        // 3. 물리적인 파일 처리 로직이 완전히 사라짐.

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
    public void deleteJujuListFile(Long id, Long currentUserId) { // 1. currentUserId 파라미터 추가
        // 2. 삭제할 파일을 DB에서 조회
        JujuListFile entity = jujuListFileRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("삭제할 주주명부 파일을 찾을 수 없습니다. ID: " + id));

        // 3. (핵심) 현재 로그인한 사용자가 파일 소유자인지 권한 확인
        if (!entity.getSubmitter().getId().equals(currentUserId)) {
            // 소유자가 아니면 AccessDeniedException을 발생시켜 작업 중단
            throw new AccessDeniedException("이 파일을 삭제할 권한이 없습니다.");
        }

        // 4. 권한이 확인된 경우에만 삭제 로직 수행
        jujuListFileRepository.delete(entity); // deleteById(id) 대신 조회한 엔티티를 바로 삭제하는 것이 더 효율적입니다.
    }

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
