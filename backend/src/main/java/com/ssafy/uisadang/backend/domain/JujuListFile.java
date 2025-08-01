package com.ssafy.uisadang.backend.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "juju_list_file")
public class JujuListFile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
}
