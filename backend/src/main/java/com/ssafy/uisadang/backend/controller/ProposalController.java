package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.constants.UserRole;
import com.ssafy.uisadang.backend.dto.MemberResponse;
import com.ssafy.uisadang.backend.dto.ProposalDto;
import com.ssafy.uisadang.backend.dto.ProposalStatusUpdateRequestDto;
import com.ssafy.uisadang.backend.oauth2.CustomOAuth2User;
import com.ssafy.uisadang.backend.oauth2.CustomUserDetails;
import com.ssafy.uisadang.backend.service.MemberService;
import com.ssafy.uisadang.backend.service.ProposalService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Objects;

@Tag(name = "주주 제안", description = "주주 제안(의안제출서) 관리 API")
@SecurityRequirement(name = "bearer-key")
@RestController
@RequestMapping("/v1/proposal")
@RequiredArgsConstructor
public class ProposalController {

    private final ProposalService proposalService;
    private final MemberService memberService;

    @Operation(summary = "주주 제안 정보 생성", description = "업로드된 주주 제안의 정보를 DB에 저장합니다. (파일 첨부는 선택 사항이며, 첨부 시 /api/v1/files/upload API를 먼저 사용해야 합니다.)")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "제안 정보 생성 성공",
                    content = @Content(schema = @Schema(implementation = ProposalDto.class))),
            @ApiResponse(responseCode = "400", description = "잘못된 요청 데이터"),
            @ApiResponse(responseCode = "401", description = "인증되지 않은 사용자"),
            @ApiResponse(responseCode = "404", description = "관련된 총회 또는 사용자를 찾을 수 없음")
    })
    @PostMapping
    public ResponseEntity<ProposalDto> create(
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails customUser,
            @RequestBody ProposalDto dto
    ) {
        ProposalDto createdDto = proposalService.createProposal(dto, customUser.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(createdDto);
    }

    @Operation(summary = "ID로 주주 제안 조회", description = "ID로 특정 주주 제안 정보를 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = ProposalDto.class))),
            @ApiResponse(responseCode = "404", description = "제안을 찾을 수 없음")
    })
    @GetMapping("/{id}")
    public ResponseEntity<ProposalDto> getById(@PathVariable Long id) {
        ProposalDto dto = proposalService.getProposalById(id);
        return ResponseEntity.ok(dto);
    }

    @Operation(summary = "내 제안 목록 조회", description = "현재 로그인한 사용자가 제출한 모든 주주 제안 목록을 조회합니다.")
    @ApiResponse(responseCode = "200", description = "조회 성공")
    @GetMapping("/me")
    public ResponseEntity<List<ProposalDto>> getByCurrentProposer(
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails customUser
    ) {
        List<ProposalDto> dtoList = proposalService.getProposalsByProposerId(customUser.getId());
        return ResponseEntity.ok(dtoList);
    }

    @Operation(summary = "총회별 주주 제안 목록 조회", description = "특정 총회(Meeting)에 제출된 모든 주주 제안 목록을 조회합니다.")
    @ApiResponse(responseCode = "200", description = "조회 성공")
    @GetMapping("/meeting/{meetingId}")
    public ResponseEntity<List<ProposalDto>> getByMeetingId(@PathVariable Long meetingId) {
        List<ProposalDto> dtoList = proposalService.getProposalsByMeetingId(meetingId);
        return ResponseEntity.ok(dtoList);
    }

    // --- [신규] 제안 상태 변경 API ---
    @Operation(summary = "주주 제안 상태 변경 (승인/반려)", description = "관리자가 주주 제안의 상태를 '승인' 또는 '반려'로 변경합니다. (관리자 권한 필요)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "상태 변경 성공",
                    content = @Content(schema = @Schema(implementation = ProposalDto.class))),
            @ApiResponse(responseCode = "401", description = "인증되지 않은 사용자"),
            @ApiResponse(responseCode = "403", description = "권한 없음 (관리자가 아님)"),
            @ApiResponse(responseCode = "404", description = "제안 또는 사용자를 찾을 수 없음")
    })
    @PatchMapping("/{proposalId}/status")
    public ResponseEntity<ProposalDto> updateStatus(
            @Parameter(description = "상태를 변경할 제안의 ID") @PathVariable Long proposalId,
            @RequestBody ProposalStatusUpdateRequestDto requestDto,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails customUser
    ) {
        // 2. 관리자 권한 확인 로직
        MemberResponse member = memberService.findById(customUser.getId())
                .orElseThrow(() -> new EntityNotFoundException("요청한 사용자 정보를 찾을 수 없습니다. ID: " + customUser.getId()));

        // MemberResponse의 Role이 "ADMIN"이 아니면 예외 발생
        // (Role이 Enum 타입이라면 Objects.equals(member.getRole(), Role.ADMIN) 과 같이 비교)
        // 'Role' 부분은 실제 사용하시는 Enum 클래스 이름으로 바꿔주세요. (예: MemberRole)
        if (member.getRole() != UserRole.ADMIN) {
            throw new AccessDeniedException("이 작업을 수행할 권한이 없습니다.");
        }


        // 3. 권한이 확인되면 기존 서비스 로직 호출
        ProposalDto updatedDto = proposalService.updateProposalStatus(
                proposalId,
                requestDto.getStatus(),
                requestDto.getRejectReason()
        );
        return ResponseEntity.ok(updatedDto);
    }

    @Operation(summary = "주주 제안 삭제", description = "ID로 특정 주주 제안 및 관련 파일을 삭제합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "삭제 성공"),
            @ApiResponse(responseCode = "403", description = "삭제 권한 없음"),
            @ApiResponse(responseCode = "404", description = "삭제할 제안을 찾을 수 없음")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails customUser
    ) {
        proposalService.deleteProposal(id, customUser.getId());
        return ResponseEntity.noContent().build();
    }
}
