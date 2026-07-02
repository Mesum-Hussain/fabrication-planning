package com.fabrication.planning.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "batch_spools")
@Data
public class BatchSpool {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "batch_id", nullable = false)
    private Batch batch;
    
    @ManyToOne
    @JoinColumn(name = "spool_id", nullable = false)
    private Spool spool;
}
