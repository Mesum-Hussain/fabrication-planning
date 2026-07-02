package com.fabrication.planning.controller;

import com.fabrication.planning.model.MaterialStock;
import com.fabrication.planning.repository.MaterialStockRepository;
import com.fabrication.planning.service.FabricationPlanningService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/materials")
public class MaterialStockController {
    @Autowired
    private MaterialStockRepository repository;
    @Autowired
    private FabricationPlanningService service;

    @GetMapping
    public List<MaterialStock> findAll() {
        return service.getMaterials();
    }

    @GetMapping("/{id}")
    public MaterialStock findById(@PathVariable Long id) {
        return repository.findById(id).orElseThrow(() -> new RuntimeException("MaterialStock not found"));
    }

    @PostMapping
    public MaterialStock save(@RequestBody MaterialStock material) {
        return service.createMaterial(material);
    }

    @PutMapping("/{id}")
    public MaterialStock update(@PathVariable Long id, @RequestBody MaterialStock material) {
        return service.updateMaterial(id, material);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.deleteMaterial(id);
    }
}
