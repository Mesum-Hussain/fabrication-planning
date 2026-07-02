package com.fabrication.planning.controller;

import com.fabrication.planning.model.Spool;
import com.fabrication.planning.model.SpoolMaterial;
import com.fabrication.planning.repository.SpoolMaterialRepository;
import com.fabrication.planning.repository.SpoolRepository;
import com.fabrication.planning.service.FabricationPlanningService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/spools")
public class SpoolController {
    @Autowired
    private SpoolRepository repository;
    @Autowired
    private SpoolMaterialRepository materialRepository;
    @Autowired
    private FabricationPlanningService service;

    @GetMapping
    public List<Spool> findAll() {
        return service.getSpools();
    }

    @GetMapping("/{id}")
    public Spool findById(@PathVariable Long id) {
        return repository.findById(id).orElseThrow(() -> new RuntimeException("Spool not found"));
    }

    @GetMapping("/{id}/materials")
    public List<SpoolMaterial> getMaterials(@PathVariable Long id) {
        return materialRepository.findBySpoolId(id);
    }

    @PostMapping("/{id}/materials")
    public List<SpoolMaterial> addMaterials(@PathVariable Long id, @RequestBody List<Map<String, Object>> materials) {
        return service.addMaterials(id, materials);
    }

    @DeleteMapping("/materials/{id}")
    public void deleteMaterial(@PathVariable Long id) {
        service.deleteSpoolMaterial(id);
    }

    @PostMapping
    public Spool save(@RequestBody Map<String, Object> payload) {
        return service.createSpool(payload);
    }

    @PutMapping("/{id}")
    public Spool update(@PathVariable Long id, @RequestBody Spool spool) {
        if (!repository.existsById(id)) {
            throw new RuntimeException("Spool not found");
        }
        Spool existing = repository.findById(id).get();
        if (FabricationPlanningService.BATCHED.equalsIgnoreCase(existing.getStatus())) {
            throw new RuntimeException("Cannot update a batched spool");
        }
        spool.setId(id);
        return repository.save(spool);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.deleteSpool(id);
    }
}
