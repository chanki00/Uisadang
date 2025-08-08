package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.domain.RelatedJuju;
import com.ssafy.uisadang.backend.dto.RelatedJujuDto;
import com.ssafy.uisadang.backend.dto.RelatedRequest;
import com.ssafy.uisadang.backend.service.RelatedJujuService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.apache.coyote.Response;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "이해관계", description = "이해관계 API")
@RestController
@RequestMapping("/v1/related/juju")
@RequiredArgsConstructor
public class RelatedJujuController {

    private final RelatedJujuService relatedJujuService;

    @GetMapping("/{meetingId}")
    public ResponseEntity<List<RelatedJujuDto>> getRelatedJuju(@PathVariable Long meetingId) {
        List<RelatedJujuDto> allByMeetingId = relatedJujuService.findAllByMeetingId(meetingId);

        return ResponseEntity.ok(allByMeetingId);
    }

    @PostMapping("/{meetingId}/filter")
    public ResponseEntity<List<RelatedJujuDto>> getRelatedJujuByFilter(@PathVariable Long meetingId,
                                                                       @RequestBody RelatedRequest request) {
        List<RelatedJujuDto> allByFilter = relatedJujuService.findAllByFilter(meetingId, request);
        return ResponseEntity.ok(allByFilter);
    }

    @PostMapping("/{relatedId}")
    public ResponseEntity<RelatedJujuDto> createRelatedJuju(@PathVariable Long relatedId) {
        RelatedJujuDto relatedJujuDto = relatedJujuService.saveRelatedJuju(relatedId);

        return ResponseEntity.ok(relatedJujuDto);
    }

    @DeleteMapping("/{relatedId}")
    public ResponseEntity<Boolean> deleteRelatedJuju(@PathVariable Long relatedId) {
        relatedJujuService.deleteRelatedJuju(relatedId);

        return ResponseEntity.ok().build();
    }
}
