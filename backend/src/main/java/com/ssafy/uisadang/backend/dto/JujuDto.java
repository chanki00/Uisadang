package com.ssafy.uisadang.backend.dto;

import com.ssafy.uisadang.backend.domain.Juju;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class JujuDto {
    private Long id;
    private Long jujuListFileId;
    private Long meetingId;
    private String jujuNum;
    private String jujuName;
    private Long stocks;
    private String stockType;

    public JujuDto(Juju juju) {
        this.id = juju.getId();
        this.jujuListFileId = juju.getJujuListFile().getId();
        this.meetingId = juju.getMeeting().getId();
        this.jujuNum = juju.getJujuNum();
        this.jujuName = juju.getJujuName();
        this.stocks = juju.getStocks();
        this.stockType = juju.getStockType();
    }
}
