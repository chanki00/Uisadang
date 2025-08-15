package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.MeetingResponse;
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
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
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
    @GetMapping("/me")
    public ResponseEntity<MemberResponse> findMemberById(
            @Parameter(description = "인증된 회원의 ID", required = true, hidden = true)
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        System.out.println("멤버조회");
        Long id =  userDetails.getId();
        Optional<MemberResponse> member = mService.findById(id);

        System.out.println(SecurityContextHolder.getContext().getAuthentication());


        return ResponseEntity.of(member);
    }

    @Operation(summary = "참여한 총회 목록 정보 조회", description = """
            현재 로그인한 회원이 참여한 총회 목록을 조회<br>
            오른쪽 위 Authorize 누르고 로그인 후 발급 받은 AccessToken 입력 후 사용
            """)
    @GetMapping("/meetings")
    public ResponseEntity<List<MeetingResponse>> findMeetingByMemberId(@AuthenticationPrincipal CustomUserDetails userDetails) {

        List<MeetingResponse> ret = mService.findMeetingByMemberId(userDetails.getId());

        return ResponseEntity.ok(ret);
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

    @Operation(summary = "로그아웃", description = """
    현재 인증된 사용자를 로그아웃합니다.<br>
    쿠키, 세션 및 인증정보를 삭제합니다.
    """)
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "로그아웃 성공"),
            @ApiResponse(responseCode = "401", description = "인증 안됨")
    })
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletResponse response) {
        SecurityContextHolder.clearContext();
        Cookie cookie = new Cookie("Authorization", null);
        cookie.setPath("/"); // 쿠키 경로 설정 (대부분 "/"가 안전)
        cookie.setHttpOnly(true); // 보안을 위해 HttpOnly 설정 (원래 쿠키 설정에 맞게)
        cookie.setMaxAge(0); // 유효기간 0으로 설정해서 즉시 삭제 요청
        response.addCookie(cookie);
        return ResponseEntity.ok().build();
    }
}
