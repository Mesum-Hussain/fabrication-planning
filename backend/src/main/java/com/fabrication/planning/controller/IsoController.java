package com.fabrication.planning.controller;

import com.fabrication.planning.model.Iso;
import com.fabrication.planning.repository.IsoRepository;
import com.fabrication.planning.service.FabricationPlanningService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/isos")
public class IsoController {
    @Autowired
    private IsoRepository repository;
    @Autowired
    private FabricationPlanningService service;

    @GetMapping
    public List<Iso> findAll() {
        return service.getIsos();
    }

    @GetMapping("/{id}")
    public Iso findById(@PathVariable Long id) {
        return repository.findById(id).orElseThrow(() -> new RuntimeException("Iso not found"));
    }

    @GetMapping("/next-number")
    public String getNextNumber() {
        return service.getNextIsoNumber();
    }

    @PostMapping
    public Iso save(@RequestBody Iso iso) {
        iso.setIsoNo(service.getNextIsoNumber());
        iso.setRevision(0);
        return repository.save(iso);
    }

    @PutMapping("/{id}")
    public Iso update(@PathVariable Long id, @RequestBody Iso iso) {
        Iso existingIso = repository.findById(id).orElseThrow(() -> new RuntimeException("Iso not found"));
        iso.setId(id);
        iso.setRevision(existingIso.getRevision() + 1);
        return repository.save(iso);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.deleteIso(id);
    }
}
