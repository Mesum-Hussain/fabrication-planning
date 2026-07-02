package com.fabrication.planning.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "spools")
@Data
public class Spool {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "spool_no", nullable = false)
    private String spoolNo;
    
    @ManyToOne
    @JoinColumn(name = "iso_id", nullable = false)
    private Iso iso;
    
    private String status;
}
