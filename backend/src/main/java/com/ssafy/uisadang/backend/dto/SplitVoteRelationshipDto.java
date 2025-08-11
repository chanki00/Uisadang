package com.ssafy.uisadang.backend.dto;

import com.ssafy.uisadang.backend.domain.SplitVoteRelationship;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SplitVoteRelationshipDto {
    private Long splitVoteId;
    private String jujuNum;

    public SplitVoteRelationshipDto(SplitVoteRelationship splitVoteRelationship) {
        this.splitVoteId = splitVoteRelationship.getSplitVoteId();
        this.jujuNum = splitVoteRelationship.getJujuNum();
    }
}
