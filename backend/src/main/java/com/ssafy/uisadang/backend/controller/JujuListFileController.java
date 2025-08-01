package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.JujuListFileDto;
import com.ssafy.uisadang.backend.service.JujuFileListService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "주주명단 파일", description = "주주명단 파일 관련 API")
@RestController
@RequestMapping("/v1/juju-list-files")  // API 기본 경로 설정 (버전 v1)
@RequiredArgsConstructor
public class JujuListFileController {

    private final JujuFileListService jujuFileListService;

    /**
     * 전체 jujuListFile 목록 조회 (DTO 리스트 반환)
     * GET /v1/juju-list-files
     */
    @GetMapping
    public ResponseEntity<List<JujuListFileDto>> getAll() {
        List<JujuListFileDto> list = jujuFileListService.findAll();
        return ResponseEntity.ok(list);
    }

    /**
     * 특정 JujuListFile 단건 조회 (DTO 반환)
     * GET /v1/juju-list-files/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<JujuListFileDto> getById(@PathVariable Long id) {
        return jujuFileListService.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    /**
     * 특정 meetingId로 연관된 JujuListFile 리스트 조회 (DTO 리스트 반환)
     * GET /v1/juju-list-files/meeting/{meetingId}
     */
    @GetMapping("/meeting/{meetingId}")
    public ResponseEntity<List<JujuListFileDto>> getByMeetingId(@PathVariable Long meetingId) {
        List<JujuListFileDto> list = jujuFileListService.findByMeetingId(meetingId);
        return ResponseEntity.ok(list);
    }

    /**
     * JujuListFile 생성 또는 업데이트 (DTO 사용)
     * POST /v1/juju-list-files
     */
    @PostMapping
    public ResponseEntity<JujuListFileDto> create(@RequestBody JujuListFileDto dto) {
        JujuListFileDto saved = jujuFileListService.save(dto);
        return ResponseEntity.ok(saved);
    }

    /**
     * JujuListFile 단건 삭제
     * DELETE /v1/juju-list-files/{id}
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        jujuFileListService.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
