package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.ProxyRelationshipDto;
import com.ssafy.uisadang.backend.service.ProxyService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/v1/proxy")
@RequiredArgsConstructor
public class ProxyController {

    private final ProxyService proxyService;

    @GetMapping("/{meetingId}")
    public ResponseEntity<List<ProxyRelationshipDto>> getProxyRelationshipByMeetingId(@PathVariable Long meetingId) {
        List<ProxyRelationshipDto> proxyRelationshipList = proxyService.findAllByMeetingId(meetingId);

        return ResponseEntity.ok(proxyRelationshipList);
    }

    @PostMapping("/{electronicProxyId}")
    public ResponseEntity<ProxyRelationshipDto> createRelationship(@PathVariable Long electronicProxyId) {
        ProxyRelationshipDto proxyRelationshipDto = proxyService.saveProxyRelationship(electronicProxyId);
        return ResponseEntity.ok(proxyRelationshipDto);
    }

    @DeleteMapping("/{electronicProxyId}")
    public ResponseEntity<Void> deleteProxyRelationship(@PathVariable Long electronicProxyId) {
        proxyService.deleteProxyRelationship(electronicProxyId);

        return ResponseEntity.ok().build();
    }
}
