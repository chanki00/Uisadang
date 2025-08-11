package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.JoinInfoResponseDto;
import com.ssafy.uisadang.backend.oauth2.CustomOAuth2User;
import com.ssafy.uisadang.backend.service.RoomService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "주주총회 방 API", description = "주주총회 방 참여 및 관리 관련 API")
@RestController
@RequestMapping("/v1/room")
@RequiredArgsConstructor
public class RoomController {

    private final RoomService roomService;

    @Operation(summary = "주주총회 방 참여", description = "특정 주주총회 방에 참여하기 위한 정보를 요청합니다. 성공 시 LiveKit 접속 토큰이 발급됩니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "참여 정보 및 토큰 발급 성공",
                    content = @Content(schema = @Schema(implementation = JoinInfoResponseDto.class))),
            @ApiResponse(responseCode = "401", description = "인증되지 않은 사용자 (로그인 필요)"),
            @ApiResponse(responseCode = "403", description = "해당 방에 참여할 권한이 없음"),
            @ApiResponse(responseCode = "404", description = "존재하지 않는 방")
    })
    @PostMapping("/{roomId}/join")
    public ResponseEntity<JoinInfoResponseDto> joinRoom(
            @Parameter(description = "총회 ID", required = true) @PathVariable Long roomId
           //  @Parameter(hidden = true) @AuthenticationPrincipal CustomOAuth2User customUser // 임시로 인증은 제외
    ) {
        // 서비스 계층에 '방 ID'와 '현재 사용자 ID'를 전달하여 참여 정보를 요청합니다.
        // JoinInfoResponseDto joinInfo = roomService.getJoinInfo(roomId, customUser.getId());
        JoinInfoResponseDto joinInfo = roomService.getJoinInfo(roomId, 1L); // 임시로 하드코딩
        // 1 관리자 => 스트리밍 열고
        // 여기와서 3으로 바꾸고
        // 3 유저
        // 41로 바꾸고
        // 41 유저

        // 서비스로부터 받은 참여 정보를 클라이언트에게 200 OK 응답으로 전달합니다.
        return ResponseEntity.ok(joinInfo);
    }
}
