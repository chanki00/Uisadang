package com.ssafy.uisadang.backend.ai.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

@Data
public class WebhookPayloadDto {

    private String event;
    private RoomDto room;
    private ParticipantDto participant;
    private TrackDto track;
    private String id;
    private String createdAt;

    @Data
    public static class RoomDto {
        private String sid;
        private String name;
        // 필요시 추가 필드 작성
    }

    @Data
    public static class ParticipantDto {
        private String sid;
        private String identity;
        // 필요시 추가 필드 작성
    }

    @Data
    public static class TrackDto {
        private String sid;
        private String type;
        private Integer width;
        private Integer height;
        private Boolean simulcast;
        private String source;
        private List<LayerDto> layers;
        private String mimeType;
        private String mid;
        private List<CodecDto> codecs;
        private String stream;
        private VersionDto version;

        @Data
        public static class LayerDto {
            private Integer width;
            private Integer height;
            private Integer bitrate;
            private Long ssrc;
            private String quality;  // Optional, nullable 필드
        }

        @Data
        public static class CodecDto {
            private String mimeType;
            private String mid;
            private String cid;
            private List<LayerDto> layers;
        }

        @Data
        public static class VersionDto {
            @JsonProperty("unixMicro")
            private Long unixMicro;
        }
    }
}
