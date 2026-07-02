package com.fabrication.planning.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "material_stock")
@Data
public class MaterialStock {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true)
    private String code;
    
    private String description;
    
    @Column(nullable = false)
    private Integer quantity;
}
