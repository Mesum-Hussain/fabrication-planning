package com.fabrication.planning.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "isos")
@Data
public class Iso {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "iso_no", nullable = false)
    private String isoNo;
    
    @Column(name = "revision", nullable = false)
    private Integer revision = 0;
}
