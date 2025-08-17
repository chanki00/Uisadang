package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.dto.AdditionalDocumentDto;
import com.ssafy.uisadang.backend.domain.AdditionalDocument;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.repository.AdditionalDocumentRepository;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.MemberRepository;
import jakarta.persistence.EntityNotFoundException; // JPA 예외
import org.springframework.security.access.AccessDeniedException; // Spring Security 예외
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronizationAdapter;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.util.StringUtils; // Spring의 StringUtils

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class AdditionalDocumentServiceImpl implements AdditionalDocumentService {

    private final AdditionalDocumentRepository additionalDocumentRepository;
    private final MeetingRepository meetingRepository;
    private final MemberRepository memberRepository;
    private final FileService fileService; // FileService 주입

    public AdditionalDocumentServiceImpl(AdditionalDocumentRepository additionalDocumentRepository,
                                         MeetingRepository meetingRepository,
                                         MemberRepository memberRepository,
                                         FileService fileService) { // 생성자에 FileService 추가
        this.additionalDocumentRepository = additionalDocumentRepository;
        this.meetingRepository = meetingRepository;
        this.memberRepository = memberRepository;
        this.fileService = fileService;
    }

    @Override
    @Transactional
    public AdditionalDocumentDto createDocument(AdditionalDocumentDto additionalDocumentDto) {
        Meeting meeting = meetingRepository.findById(additionalDocumentDto.getMeetingId())
                .orElseThrow(() -> new IllegalArgumentException("Meeting not found with ID: " + additionalDocumentDto.getMeetingId()));
        Member member = memberRepository.findById(additionalDocumentDto.getMemberId())
                .orElseThrow(() -> new IllegalArgumentException("Member not found with ID: " + additionalDocumentDto.getMemberId()));

        AdditionalDocument additionalDocument = additionalDocumentDto.toEntity();
        additionalDocument.setMeeting(meeting);
        additionalDocument.setMember(member);

        AdditionalDocument savedDocument = additionalDocumentRepository.save(additionalDocument);
        return AdditionalDocumentDto.fromEntity(savedDocument);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<AdditionalDocumentDto> getDocumentById(Long id) {
        return additionalDocumentRepository.findById(id)
                .map(AdditionalDocumentDto::fromEntity);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AdditionalDocumentDto> getDocumentsByMeetingId(Long meetingId) {
        return additionalDocumentRepository.findByMeetingId(meetingId).stream()
                .map(AdditionalDocumentDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<AdditionalDocumentDto> getDocumentsByMemberId(Long memberId) {
        return additionalDocumentRepository.findByMemberId(memberId).stream()
                .map(AdditionalDocumentDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<AdditionalDocumentDto> getDocumentsByMeetingIdAndMemberId(Long meetingId, Long memberId) {
        return additionalDocumentRepository.findByMeetingIdAndMemberId(meetingId, memberId).stream()
                .map(AdditionalDocumentDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional // 삭제 작업에는 반드시 트랜잭션이 필요
    public void deleteDocument(Long id, Long currentUserId) {
        // 1. 엔티티 조회 및 존재 여부 확인
        AdditionalDocument documentToDelete = additionalDocumentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("삭제할 추가 서류를 찾을 수 없습니다. ID: " + id));

        // 2. 현재 로그인한 사용자가 서류의 작성자(member)인지 권한 확인
        if (!documentToDelete.getMember().getId().equals(currentUserId)) {
            throw new AccessDeniedException("이 추가 서류를 삭제할 권한이 없습니다.");
        }

        // 3. DB에서 엔티티가 삭제되기 전에 파일 경로를 미리 가져옵니다.
        String storedFilePath = documentToDelete.getFilePath(); // AdditionalDocument 엔티티의 getFilePath() 사용

        // 4. 데이터베이스에서 AdditionalDocument 엔티티를 삭제합니다.
        additionalDocumentRepository.delete(documentToDelete);

        // 5. 파일 경로가 존재할 경우, DB 트랜잭션이 성공적으로 커밋된 후에 파일 삭제를 실행합니다.
        //    - 이렇게 하면 DB 삭제가 실패했을 때 파일만 삭제되는 데이터 불일치 상황을 방지할 수 있습니다.
        if (StringUtils.hasText(storedFilePath)) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronizationAdapter() {
                @Override
                public void afterCommit() {
                    // FileService를 통해 S3 등 파일 저장소에 저장된 실제 파일을 삭제합니다.
                    fileService.deleteFile(storedFilePath);
                }
            });
        }
    }
}
