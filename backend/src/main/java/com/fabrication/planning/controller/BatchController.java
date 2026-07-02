package com.fabrication.planning.controller;

import com.fabrication.planning.model.Batch;
import com.fabrication.planning.model.BatchSpool;
import com.fabrication.planning.repository.BatchRepository;
import com.fabrication.planning.service.FabricationPlanningService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/batches")
public class BatchController {
    @Autowired
    private BatchRepository repository;
    @Autowired
    private FabricationPlanningService fabricationPlanningService;

    @GetMapping
    public List<Batch> findAll() {
        return fabricationPlanningService.getBatches();
    }

    @GetMapping("/{id}")
    public Batch findById(@PathVariable Long id) {
        return repository.findById(id).orElseThrow(() -> new RuntimeException("Batch not found"));
    }

    @GetMapping("/{id}/spools")
    public List<BatchSpool> getSpools(@PathVariable Long id) {
        return fabricationPlanningService.getBatchSpools(id);
    }

    @PostMapping("/generate")
    public Batch generateBatch() {
        return fabricationPlanningService.generateBatch();
    }
}
