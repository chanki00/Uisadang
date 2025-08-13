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
import org.springframework.transaction.support.TransactionSynchronizationAdapter;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.util.StringUtils;
// import org.springframework.web.multipart.MultipartFile; // 더 이상 필요 없으므로 제거

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class JujuListFileServiceImpl implements JujuListFileService {

    private final JujuListFileRepository jujuListFileRepository;
    private final MeetingRepository meetingRepository;
    private final MemberRepository memberRepository;
    private final FileService fileService;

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
    public void deleteJujuListFile(Long id, Long currentUserId) {
        // 1. 엔티티 조회
        JujuListFile jujuListFile = jujuListFileRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("삭제할 주주명부 파일을 찾을 수 없습니다. ID: " + id));

        // 2. 현재 로그인한 사용자가 파일 소유자인지 권한 확인
        if (!jujuListFile.getSubmitter().getId().equals(currentUserId)) {
            throw new AccessDeniedException("이 파일을 삭제할 권한이 없습니다.");
        }

        // 3. DB에서 엔티티가 삭제되기 전에 파일 경로(S3에 저장된 파일명)를 미리 가져옵니다.
        // ※ JujuListFile 엔티티에 저장된 파일명을 가져오는 메소드명을 확인 후 맞춰주세요. (예: getStoredFileName())
        String storedFileName = jujuListFile.getFilePath();

        // 4. 데이터베이스에서 JujuListFile 엔티티를 삭제합니다.
        jujuListFileRepository.delete(jujuListFile);

        // 5. 파일 경로가 존재할 경우, DB 트랜잭션이 성공적으로 커밋된 후에 S3 파일 삭제를 실행합니다.
        //    - 이렇게 하면 DB 삭제가 실패했을 때 파일만 삭제되는 데이터 불일치 상황을 방지할 수 있습니다.
        if (StringUtils.hasText(storedFileName)) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronizationAdapter() {
                @Override
                public void afterCommit() {
                    // FileService를 통해 S3에 저장된 실제 파일을 삭제합니다.
                    fileService.deleteFile(storedFileName);
                }
            });
        }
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
