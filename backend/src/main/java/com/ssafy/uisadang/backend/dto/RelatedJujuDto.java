package com.ssafy.uisadang.backend.dto;

import com.ssafy.uisadang.backend.domain.RelatedJuju;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RelatedJujuDto {
    private Long relatedId;
    private String jujuNum;

    public RelatedJujuDto(RelatedJuju relatedJuju) {
        this.relatedId = relatedJuju.getRelatedId();
        this.jujuNum = relatedJuju.getJujuNum();
    }
}
