package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.AdditionalDocumentDto;
import com.ssafy.uisadang.backend.oauth2.CustomUserDetails;
import com.ssafy.uisadang.backend.service.AdditionalDocumentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal; // AuthenticationPrincipal 임포트
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@Tag(name = "추가 서류", description = "총회 관련 추가 서류 관리 API")
@RestController
@RequestMapping("/v1/additional-document") // 버전과 함께 URL 경로 설정
@RequiredArgsConstructor // final 필드에 대한 생성자를 자동으로 생성하여 의존성 주입
public class AdditionalDocumentController {

    private final AdditionalDocumentService additionalDocumentService;

    /**
     * 새로운 추가 서류를 생성합니다.
     */
    @Operation(summary = "추가 서류 생성", description = "새로운 총회 관련 추가 서류를 생성합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "추가 서류 생성 성공",
                    content = @Content(schema = @Schema(implementation = AdditionalDocumentDto.class))),
            @ApiResponse(responseCode = "400", description = "잘못된 요청 (예: 필수 필드 누락, 유효성 검사 실패)",
                    content = @Content(schema = @Schema(example = "{\"message\": \"유효성 검사 실패\"}"))),
            @ApiResponse(responseCode = "404", description = "총회 ID 또는 회원 ID를 찾을 수 없음")
    })
    @PostMapping
    public ResponseEntity<AdditionalDocumentDto> createDocument(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    description = "생성할 추가 서류 데이터",
                    required = true,
                    content = @Content(schema = @Schema(implementation = AdditionalDocumentDto.class))
            )
            @RequestBody @Valid AdditionalDocumentDto additionalDocumentDto) {
        AdditionalDocumentDto createdDocument = additionalDocumentService.createDocument(additionalDocumentDto);
        return new ResponseEntity<>(createdDocument, HttpStatus.CREATED);
    }

    /**
     * 특정 ID에 해당하는 추가 서류를 조회합니다.
     */
    @Operation(summary = "추가 서류 단건 조회", description = "서류 ID를 통해 단일 추가 서류를 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = AdditionalDocumentDto.class))),
            @ApiResponse(responseCode = "404", description = "추가 서류를 찾을 수 없음")
    })
    @GetMapping("/{id}")
    public ResponseEntity<AdditionalDocumentDto> getDocumentById(
            @Parameter(description = "조회할 추가 서류의 ID", required = true, example = "1")
            @PathVariable Long id) {
        Optional<AdditionalDocumentDto> document = additionalDocumentService.getDocumentById(id);
        return document.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    /**
     * 특정 총회(Meeting) ID에 해당하는 모든 추가 서류를 조회합니다.
     */
    @Operation(summary = "총회 별 추가 서류 목록 조회", description = "특정 총회(Meeting)의 ID로 해당 총회에 속하는 모든 추가 서류를 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = AdditionalDocumentDto.class)))
    })
    @GetMapping("/by-meeting/{meetingId}")
    public ResponseEntity<List<AdditionalDocumentDto>> getDocumentsByMeetingId(
            @Parameter(description = "조회할 총회의 ID", required = true, example = "10")
            @PathVariable Long meetingId) {
        List<AdditionalDocumentDto> documents = additionalDocumentService.getDocumentsByMeetingId(meetingId);
        return ResponseEntity.ok(documents);
    }

    /**
     * 특정 회원(Member) ID가 업로드한 모든 추가 서류를 조회합니다.
     */
    @Operation(summary = "회원 별 추가 서류 목록 조회", description = "특정 회원(Member) ID로 해당 회원이 업로드한 모든 추가 서류를 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = AdditionalDocumentDto.class)))
    })
    @GetMapping("/by-member/{memberId}")
    public ResponseEntity<List<AdditionalDocumentDto>> getDocumentsByMemberId(
            @Parameter(description = "조회할 회원의 ID", required = true, example = "5")
            @PathVariable Long memberId) {
        List<AdditionalDocumentDto> documents = additionalDocumentService.getDocumentsByMemberId(memberId);
        return ResponseEntity.ok(documents);
    }

    /**
     * 특정 총회(Meeting) ID와 회원(Member) ID에 해당하는 추가 서류를 조회합니다.
     */
    @Operation(summary = "총회 및 회원 기준 추가 서류 검색", description = "총회 ID와 회원 ID를 모두 사용하여 특정 추가 서류를 검색합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = AdditionalDocumentDto.class)))
    })
    @GetMapping("/search")
    public ResponseEntity<List<AdditionalDocumentDto>> getDocumentsByMeetingIdAndMemberId(
            @Parameter(description = "조회할 총회의 ID", required = true, example = "10")
            @RequestParam Long meetingId,
            @Parameter(description = "조회할 회원의 ID", required = true, example = "5")
            @RequestParam Long memberId) {
        List<AdditionalDocumentDto> documents = additionalDocumentService.getDocumentsByMeetingIdAndMemberId(meetingId, memberId);
        return ResponseEntity.ok(documents);
    }

    /**
     * 특정 ID에 해당하는 추가 서류를 삭제합니다.
     */
    @Operation(summary = "추가 서류 삭제", description = "서류 ID에 해당하는 추가 서류를 삭제합니다. 파일 업로드 권한이 있는 사용자만 삭제할 수 있습니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "삭제 성공 (콘텐츠 없음)"),
            @ApiResponse(responseCode = "401", description = "인증되지 않은 사용자"),
            @ApiResponse(responseCode = "403", description = "권한 없음 (삭제 권한이 없는 사용자)"),
            @ApiResponse(responseCode = "404", description = "삭제할 추가 서류를 찾을 수 없음")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDocument(
            @Parameter(description = "삭제할 추가 서류의 ID", required = true, example = "1")
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) { // CustomUserDetails를 파라미터로 추가
        try {
            // userDetails가 null이거나 Member ID를 가져올 수 없는 경우 (인증되지 않은 경우 등)
            if (userDetails == null || userDetails.getId() == null) {
                throw new IllegalStateException("인증된 사용자 정보를 찾을 수 없습니다.");
            }

            Long currentUserId = userDetails.getId(); // CustomUserDetails에서 Member ID 가져오기

            additionalDocumentService.deleteDocument(id, currentUserId);
            return ResponseEntity.noContent().build(); // 204 No Content
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build(); // 404 Not Found
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build(); // 403 Forbidden
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build(); // 401 Unauthorized
        } catch (Exception e) {
            // 기타 예상치 못한 오류
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build(); // 500 Internal Server Error
        }
    }
}
