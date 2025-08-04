package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.dto.JujuListFileDto;

import java.util.List;
import java.util.Optional;

public interface JujuFileListService {

    // ID로 조회 (DTO 반환)
    Optional<JujuListFileDto> findById(Long id);

    // 전체 조회 (DTO 리스트 반환)
    List<JujuListFileDto> findAll();

    // 저장 (DTO 입력, DTO 반환)
    JujuListFileDto save(JujuListFileDto jujuListFileDto);

    // ID로 삭제
    void deleteById(Long id);

    // meetingId(총회 ID)로 조회 (DTO 리스트 반환)
    List<JujuListFileDto> findByMeetingId(Long meetingId);
}
