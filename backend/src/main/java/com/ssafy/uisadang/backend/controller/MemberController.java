package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.MemberDto;
import com.ssafy.uisadang.backend.dto.MemberResponse;
import com.ssafy.uisadang.backend.dto.MemberUpdateRequest;
import com.ssafy.uisadang.backend.oauth2.CustomOAuth2User;
import com.ssafy.uisadang.backend.oauth2.CustomUserDetails;
import com.ssafy.uisadang.backend.service.MemberService;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@Tag(name = "회원", description = "회원 관련 API")
@RestController
@RequestMapping("/v1/member")
@RequiredArgsConstructor
public class MemberController {
    private final MemberService mService;

    /**
     * 인증된 회원의 정보 조회
     */
    @Operation(summary = "회원 정보 조회", description = """
            인증된 회원의 상세 정보를 조회합니다.<br>
            오른쪽 위 Authorize 누르고 로그인 후 발급 받은 AccessToken 입력 후 사용
            """)
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = MemberDto.class))),
            @ApiResponse(responseCode = "404", description = "회원 정보를 찾을 수 없음")
    })
    @GetMapping
    public ResponseEntity<MemberResponse> findMemberById(
            @Parameter(description = "인증된 회원의 ID", required = true, hidden = true)
            @AuthenticationPrincipal CustomOAuth2User userDetails) {
        System.out.println("멤버조회");
        Long id =  userDetails.getId();
        Optional<MemberResponse> member = mService.findById(id);

        System.out.println(SecurityContextHolder.getContext().getAuthentication());


        return ResponseEntity.of(member);
    }

    /**
     * 인증된 회원 정보 업데이트
     */
    @Operation(summary = "회원 정보 업데이트", description = """
            인증된 회원의 상세 정보를 조회합니다.<br>
            오른쪽 위 Authorize 누르고 로그인 후 발급 받은 AccessToken 입력 후 사용
            """)
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "업데이트 성공",
                    content = @Content(schema = @Schema(implementation = MemberDto.class))),
            @ApiResponse(responseCode = "400", description = "잘못된 요청 데이터")
    })
    @PatchMapping
    public ResponseEntity<MemberResponse> updateMember(
            @Parameter(description = "인증된 회원의 ID", required = true, hidden = true)
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    description = "수정할 회원 정보 요청 데이터",
                    required = true,
                    content = @Content(schema = @Schema(implementation = MemberUpdateRequest.class))
            )
            @RequestBody MemberUpdateRequest request) {
        Long id =  userDetails.getId();
        MemberResponse updated = mService.updateMember(id, request);

        return ResponseEntity.ok(updated);
    }
}
