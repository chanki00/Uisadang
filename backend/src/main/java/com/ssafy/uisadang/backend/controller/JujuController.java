package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.JujuCreateRequest;
import com.ssafy.uisadang.backend.dto.JujuDto;
import com.ssafy.uisadang.backend.dto.JujuNumRequest;
import com.ssafy.uisadang.backend.service.JujuService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "주주 목록 생성", description = "주주 목록 생성 API")
@RestController
@RequestMapping("/v1/juju")
@RequiredArgsConstructor
public class JujuController {
    private final JujuService jujuService;

    @Operation(summary = "주주 목록 저장", description = """
            주주 목록 저장 <br>
            json에는 다음 정보들 포함해서 보내기
            jujuNum, jujuName, stocks, stockType
            """)
    @PostMapping("/file/{fileId}/meeting/{meetingId}")
    public ResponseEntity<List<JujuDto>> saveJujuList(@PathVariable Long fileId,
                                                      @PathVariable Long meetingId,
                                                      @RequestBody List<JujuCreateRequest> jujuList) {
        // 디버깅용 로그
        System.out.println("주주 목록 저장 요청: " + jujuList);

        List<JujuDto> savedList = jujuService.saveJujuList(fileId, meetingId, jujuList);
        return ResponseEntity.ok(savedList);
    }

    @Operation(summary = "주주 번호로 주주 목록 조회", description = """
            주주 번호로 주주 목록 조회 <br>
            json에 주주 번호(jujuNum) 담아서 보내기
            """)
    @PostMapping("/num/{meetingId}")
    public ResponseEntity<JujuDto> findByJujuNum(@PathVariable Long meetingId, @RequestBody JujuNumRequest request) {
        System.out.println(request.getJujuNum());
        JujuDto found = jujuService.findByMeetingIdAndJujuNum(meetingId, request.getJujuNum());

        return ResponseEntity.ok(found);
    }

    @Operation(summary = "총회 id로 주주 목록 조회", description = "총회 id로 모든 주주 목록 조회")
    @GetMapping("/{meetingId}")
    public ResponseEntity<List<JujuDto>> findByMeetingId(@PathVariable Long meetingId) {
        List<JujuDto> found = jujuService.findAllByMeetingId(meetingId);

        return ResponseEntity.ok(found);
    }

    @Operation(summary = "총회 id로 관련 주주 목록 삭제", description = "총회 id로 관련된 모든 주주 목록 삭제")
    @DeleteMapping("/{meetingId}")
    public ResponseEntity<Void> deleteByMeetingId(@PathVariable Long meetingId) {
        jujuService.deleteByMeetingId(meetingId);

        return ResponseEntity.ok().build();
    }
}
