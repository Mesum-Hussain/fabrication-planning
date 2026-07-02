package com.fabrication.planning.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "spool_materials")
@Data
public class SpoolMaterial {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "spool_id", nullable = false)
    private Spool spool;
    
    @ManyToOne
    @JoinColumn(name = "material_id", nullable = false)
    private MaterialStock material;
    
    @Column(name = "qty_required", nullable = false)
    private Integer qtyRequired;
}
