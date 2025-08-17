package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.constants.MeetingStatus;
import com.ssafy.uisadang.backend.dto.MeetingDto;
import com.ssafy.uisadang.backend.oauth2.CustomUserDetails;
import com.ssafy.uisadang.backend.service.MeetingService;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "총회", description = "총회 관련 API")
@RestController
@RequestMapping("/v1/meeting")
@RequiredArgsConstructor
public class MeetingController {

    private final MeetingService meetingService;

    // 1. 총회 생성
    @Operation(summary = "총회 생성", description = "새로운 총회를 생성합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "총회 생성 성공",
                    content = @Content(schema = @Schema(implementation = MeetingDto.class))),
            @ApiResponse(responseCode = "400", description = "잘못된 요청")
    })
    @PostMapping
    public ResponseEntity<MeetingDto> create(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    description = "생성할 총회 데이터",
                    required = true,
                    content = @Content(schema = @Schema(implementation = MeetingDto.class))
            )
            @RequestBody MeetingDto dto) {
        MeetingDto created = meetingService.createMeeting(dto);
        return ResponseEntity.ok(created);
    }

    // 2. 총회 단건 조회
    @Operation(summary = "총회 단건 조회", description = "총회 ID로 단일 총회 정보를 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = MeetingDto.class))),
            @ApiResponse(responseCode = "404", description = "총회를 찾을 수 없음")
    })
    @GetMapping("/id/{id}")
    public ResponseEntity<MeetingDto> get(
            @Parameter(description = "조회할 총회의 ID", required = true, example = "1")
            @PathVariable("id") Long id) {
        MeetingDto dto = meetingService.getMeeting(id);
        return ResponseEntity.ok(dto);
    }

    // 3. 전체 총회 목록 조회
    @Operation(summary = "전체 총회 목록 조회", description = "등록된 모든 총회 목록을 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = MeetingDto.class)))
    })
    @GetMapping("/all")
    public ResponseEntity<List<MeetingDto>> getAll() {
        List<MeetingDto> list = meetingService.getAllMeetings();
        return ResponseEntity.ok(list);
    }

    // 4. 총회 수정
    @Operation(summary = "총회 수정", description = "총회 ID에 해당하는 총회 정보를 수정합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "수정 성공",
                    content = @Content(schema = @Schema(implementation = MeetingDto.class))),
            @ApiResponse(responseCode = "404", description = "수정할 총회를 찾을 수 없음"),
            @ApiResponse(responseCode = "400", description = "잘못된 요청")
    })
    @PutMapping("/{id}")
    public ResponseEntity<MeetingDto> update(
            @Parameter(description = "수정할 총회의 ID", required = true, example = "1")
            @PathVariable("id") Long id,
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    description = "수정할 총회 데이터",
                    required = true,
                    content = @Content(schema = @Schema(implementation = MeetingDto.class))
            )
            @RequestBody MeetingDto dto) {
        dto.setId(id);
        MeetingDto updated = meetingService.updateMeeting(dto);
        return ResponseEntity.ok(updated);
    }

    // 5. 총회 삭제
    @Operation(summary = "총회 삭제", description = "총회 ID에 해당하는 총회를 삭제합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "삭제 성공"),
            @ApiResponse(responseCode = "404", description = "삭제할 총회를 찾을 수 없음")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @Parameter(description = "삭제할 총회의 ID", required = true, example = "1")
            @PathVariable("id") Long id) {
        meetingService.deleteMeeting(id);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "상태별 총회 목록 조회", description = "영문 상태값(upcoming, ongoing, ended)으로 총회 목록을 조회합니다.")
    @GetMapping("/status/{statusValue}")
    public ResponseEntity<List<MeetingDto>> getMeetingsByStatus(
            @Parameter(description = "조회할 총회 상태 (upcoming, ongoing, ended)", required = true)
            @PathVariable String statusValue) {

        MeetingStatus status;

        // 1. URL로 들어온 영문 문자열을 MeetingStatus enum으로 변환합니다.
        switch (statusValue.toLowerCase()) { // 소문자로 변환하여 비교 (대소문자 무시)
            case "upcoming":
                status = MeetingStatus.예정;
                break;
            case "ongoing":
                status = MeetingStatus.진행중;
                break;
            case "ended":
                status = MeetingStatus.완료;
                break;
            default:
                // "upcoming", "ongoing", "ended" 외의 다른 값이 들어올 경우 예외 발생
                throw new IllegalArgumentException("유효하지 않은 상태 값입니다: " + statusValue);
        }

        // 2. 변환된 enum으로 서비스를 호출합니다.
        List<MeetingDto> meetings = meetingService.getMeetingsByStatus(status);
        return ResponseEntity.ok(meetings);
    }

    @Operation(summary = "내가 생성한 총회 목록 조회", description = "현재 로그인한 사용자가 생성한 모든 총회 목록을 조회합니다. 인증 토큰이 필요합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = MeetingDto.class))),
            @ApiResponse(responseCode = "401", description = "인증되지 않은 사용자")
    })
    @GetMapping("/host")
    public ResponseEntity<List<MeetingDto>> getMyMeetings(
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails customUser) {

        // 1. @AuthenticationPrincipal 어노테이션으로 받아온 사용자 정보에서 ID(hostId)를 추출합니다.
        Long hostId = customUser.getId();

        // 2. 추출한 hostId를 사용하여 서비스 레이어를 호출합니다.
        List<MeetingDto> meetings = meetingService.getMeetingsByHostId(hostId);

        // 3. 조회된 결과를 반환합니다.
        return ResponseEntity.ok(meetings);
    }


//    // 6. 가까운 미래 총회 n개 조회 (ex: /general-meetings/upcoming?count=10)
//    @Operation(summary = "가까운 미래 총회 목록 조회", description = "가까운 미래의 총회 N개를 조회합니다. 기본값은 10개입니다.")
//    @ApiResponses({
//            @ApiResponse(responseCode = "200", description = "조회 성공",
//                    content = @Content(schema = @Schema(implementation = MeetingDto.class)))
//    })
//    @GetMapping("/upcoming")
//    public ResponseEntity<List<MeetingDto>> getUpcoming(
//            @Parameter(description = "조회할 총회 개수 (기본값 10)", example = "10")
//            @RequestParam(defaultValue = "10") int count) {
//        List<MeetingDto> list = meetingService.getUpcomingMeetings(count);
//        return ResponseEntity.ok(list);
//    }
}
