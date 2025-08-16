package com.ssafy.uisadang.backend.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(name = "juju_list")
@NoArgsConstructor
public class Juju {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column
    private String jujuNum;

    // @OneToOne(cascade = CascadeType.ALL)
    @OneToOne
    @JoinColumn(name = "juju_list_file_id")
    private JujuListFile jujuListFile;


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meeting_id")
    private Meeting meeting;

    @Column
    private String jujuName;

    @Column
    private Long stocks;

    @Column
    private String stockType;
}
