package com.fabrication.planning.service;

import com.fabrication.planning.model.*;
import com.fabrication.planning.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class FabricationPlanningService {
    public static final String PENDING = "pending";
    public static final String BATCHED = "batched";

    @Autowired
    private BatchRepository batchRepository;
    @Autowired
    private BatchSpoolRepository batchSpoolRepository;
    @Autowired
    private SpoolRepository spoolRepository;
    @Autowired
    private SpoolMaterialRepository spoolMaterialRepository;
    @Autowired
    private MaterialStockRepository materialStockRepository;
    @Autowired
    private IsoRepository isoRepository;

    public List<Iso> getIsos() {
        List<Iso> isos = isoRepository.findAll();
        isos.sort((a, b) -> numberFrom(a.getIsoNo(), "ISO-(\\d+)") - numberFrom(b.getIsoNo(), "ISO-(\\d+)"));
        return isos;
    }

    public String getNextIsoNumber() {
        return "ISO-" + nextNumber(isoRepository.findAllIsoNos(), "ISO-(\\d+)");
    }

    public List<MaterialStock> getMaterials() {
        List<MaterialStock> materials = materialStockRepository.findAll();
        materials.sort((a, b) -> numberFrom(a.getCode(), "MAT-(\\d+)") - numberFrom(b.getCode(), "MAT-(\\d+)"));
        return materials;
    }

    @Transactional
    public MaterialStock createMaterial(MaterialStock material) {
        material.setId(null);
        material.setCode("MAT-" + nextNumber(materialStockRepository.findAllCodes(), "MAT-(\\d+)"));
        if (material.getQuantity() == null) {
            material.setQuantity(0);
        }
        return materialStockRepository.save(material);
    }

    @Transactional
    public MaterialStock updateMaterial(Long id, MaterialStock material) {
        MaterialStock existing = materialStockRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Material not found"));
        existing.setDescription(material.getDescription());
        existing.setQuantity(material.getQuantity());
        return materialStockRepository.save(existing);
    }

    @Transactional
    public void deleteMaterial(Long id) {
        MaterialStock material = materialStockRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Material not found"));
        List<SpoolMaterial> usedInSpools = spoolMaterialRepository.findByMaterialId(id);

        for (SpoolMaterial spoolMaterial : usedInSpools) {
            checkSpoolCanChange(spoolMaterial.getSpool());
        }
        for (SpoolMaterial spoolMaterial : usedInSpools) {
            deleteSpoolMaterial(spoolMaterial.getId());
        }
        materialStockRepository.delete(material);
    }

    public List<Spool> getSpools() {
        List<Spool> spools = spoolRepository.findAll();
        spools.sort((a, b) -> {
            int statusCompare = spoolStatusRank(a.getStatus()) - spoolStatusRank(b.getStatus());
            if (statusCompare != 0) {
                return statusCompare;
            }
            return compareSpoolNumbers(a.getSpoolNo(), b.getSpoolNo());
        });
        return spools;
    }

    public List<Spool> getSpoolsForIso(Long isoId) {
        List<Spool> spools = spoolRepository.findByIsoId(isoId);
        spools.sort((a, b) -> compareSpoolNumbers(a.getSpoolNo(), b.getSpoolNo()));
        return spools;
    }

    public List<Batch> getBatches() {
        List<Batch> batches = batchRepository.findAll();
        batches.sort((a, b) -> numberFrom(a.getBatchNo(), "BTCH-(\\d+)") - numberFrom(b.getBatchNo(), "BTCH-(\\d+)"));
        return batches;
    }

    public List<BatchSpool> getBatchSpools(Long batchId) {
        List<BatchSpool> batchSpools = batchSpoolRepository.findByBatchId(batchId);
        batchSpools.sort((a, b) -> compareSpoolNumbers(a.getSpool().getSpoolNo(), b.getSpool().getSpoolNo()));
        return batchSpools;
    }

    @Transactional
    public Spool createSpool(Map<String, Object> payload) {
        Long isoId = optionalLong(payload.get("isoId"));
        Iso iso = isoId == null ? createIso() : isoRepository.findById(isoId)
                .orElseThrow(() -> new RuntimeException("ISO not found"));

        Spool spool = new Spool();
        spool.setIso(iso);
        spool.setStatus(PENDING);
        spool.setSpoolNo(nextSpoolNumber(iso));
        spool = spoolRepository.save(spool);

        addMaterialsToSpool(spool, materialRows(payload.get("materials")));
        return spool;
    }

    @Transactional
    public List<SpoolMaterial> addMaterials(Long spoolId, List<Map<String, Object>> materials) {
        Spool spool = spoolRepository.findById(spoolId)
                .orElseThrow(() -> new RuntimeException("Spool not found"));
        checkSpoolCanChange(spool);
        return addMaterialsToSpool(spool, materials);
    }

    @Transactional
    public void deleteIso(Long id) {
        Iso iso = isoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("ISO not found"));
        List<Spool> spools = spoolRepository.findByIsoId(iso.getId());

        for (Spool spool : spools) {
            checkSpoolCanChange(spool);
        }
        for (Spool spool : spools) {
            spoolMaterialRepository.deleteAll(spoolMaterialRepository.findBySpoolId(spool.getId()));
            spoolRepository.delete(spool);
        }
        isoRepository.delete(iso);
    }

    @Transactional
    public void deleteSpool(Long id) {
        Spool spool = spoolRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Spool not found"));
        checkSpoolCanChange(spool);
        Long isoId = spool.getIso().getId();
        spoolMaterialRepository.deleteAll(spoolMaterialRepository.findBySpoolId(id));
        spoolRepository.deleteById(id);
        deleteIsoIfEmpty(isoId);
    }

    @Transactional
    public void deleteSpoolMaterial(Long id) {
        SpoolMaterial spoolMaterial = spoolMaterialRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Spool material not found"));
        Spool spool = spoolMaterial.getSpool();
        checkSpoolCanChange(spool);
        spoolMaterialRepository.deleteById(id);

        if (spoolMaterialRepository.countBySpoolId(spool.getId()) == 0) {
            Long isoId = spool.getIso().getId();
            spoolRepository.deleteById(spool.getId());
            deleteIsoIfEmpty(isoId);
        }
    }

    @Transactional
    public Batch generateBatch() {
        List<Spool> pendingSpools = spoolRepository.findByStatus(PENDING);
        pendingSpools.sort((a, b) -> compareSpoolNumbers(a.getSpoolNo(), b.getSpoolNo()));
        List<Spool> readyToBatch = new ArrayList<>();

        for (Spool spool : pendingSpools) {
            List<SpoolMaterial> requirements = spoolMaterialRepository.findBySpoolId(spool.getId());
            if (hasStockFor(requirements)) {
                deductStock(requirements);
                readyToBatch.add(spool);
            }
        }

        if (readyToBatch.isEmpty()) {
            throw new RuntimeException("No spools ready for batching.");
        }

        Batch batch = new Batch();
        batch.setBatchNo("BTCH-" + nextNumber(batchRepository.findAllBatchNos(), "BTCH-(\\d+)"));
        batch.setCreatedDate(LocalDateTime.now());
        batch = batchRepository.save(batch);

        for (Spool spool : readyToBatch) {
            BatchSpool batchSpool = new BatchSpool();
            batchSpool.setBatch(batch);
            batchSpool.setSpool(spool);
            batchSpoolRepository.save(batchSpool);

            spool.setStatus(BATCHED);
            spoolRepository.save(spool);
        }

        return batch;
    }

    private Iso createIso() {
        Iso iso = new Iso();
        iso.setIsoNo(getNextIsoNumber());
        iso.setRevision(0);
        return isoRepository.save(iso);
    }

    private String nextSpoolNumber(Iso iso) {
        int isoNumber = numberFrom(iso.getIsoNo(), "ISO-(\\d+)");
        int maxSpool = 0;
        for (Spool spool : spoolRepository.findByIsoId(iso.getId())) {
            maxSpool = Math.max(maxSpool, numberFrom(spool.getSpoolNo(), "SPL-I\\d+S(\\d+)"));
        }
        return "SPL-I" + isoNumber + "S" + (maxSpool + 1);
    }

    private List<SpoolMaterial> addMaterialsToSpool(Spool spool, List<Map<String, Object>> materials) {
        List<SpoolMaterial> saved = new ArrayList<>();
        for (Map<String, Object> materialRow : materials) {
            Long materialId = Long.valueOf(materialRow.get("materialId").toString());
            Integer quantity = Integer.valueOf(materialRow.get("quantity").toString());
            MaterialStock material = materialStockRepository.findById(materialId)
                    .orElseThrow(() -> new RuntimeException("Material not found"));

            SpoolMaterial spoolMaterial = new SpoolMaterial();
            spoolMaterial.setSpool(spool);
            spoolMaterial.setMaterial(material);
            spoolMaterial.setQtyRequired(quantity);
            saved.add(spoolMaterialRepository.save(spoolMaterial));
        }
        return saved;
    }

    private boolean hasStockFor(List<SpoolMaterial> requirements) {
        for (SpoolMaterial requirement : requirements) {
            if (requirement.getMaterial().getQuantity() < requirement.getQtyRequired()) {
                return false;
            }
        }
        return !requirements.isEmpty();
    }

    private void deductStock(List<SpoolMaterial> requirements) {
        for (SpoolMaterial requirement : requirements) {
            MaterialStock material = requirement.getMaterial();
            material.setQuantity(material.getQuantity() - requirement.getQtyRequired());
            materialStockRepository.save(material);
        }
    }

    private void checkSpoolCanChange(Spool spool) {
        if (BATCHED.equalsIgnoreCase(spool.getStatus())) {
            throw new RuntimeException("Batched spools cannot be changed.");
        }
    }

    private void deleteIsoIfEmpty(Long isoId) {
        if (spoolRepository.countByIsoId(isoId) == 0) {
            isoRepository.deleteById(isoId);
        }
    }

    private List<Map<String, Object>> materialRows(Object value) {
        if (value == null) {
            return new ArrayList<>();
        }
        return (List<Map<String, Object>>) value;
    }

    private Long optionalLong(Object value) {
        if (value == null || value.toString().isBlank()) {
            return null;
        }
        return Long.valueOf(value.toString());
    }

    private int nextNumber(List<String> values, String pattern) {
        int max = 0;
        for (String value : values) {
            max = Math.max(max, numberFrom(value, pattern));
        }
        return max + 1;
    }

    private int numberFrom(String value, String pattern) {
        if (value == null) {
            return 0;
        }
        Matcher matcher = Pattern.compile(pattern).matcher(value);
        if (!matcher.matches()) {
            return 0;
        }
        return Integer.parseInt(matcher.group(1));
    }

    private int compareSpoolNumbers(String left, String right) {
        int leftIso = numberFrom(left, "SPL-I(\\d+)S\\d+");
        int rightIso = numberFrom(right, "SPL-I(\\d+)S\\d+");
        if (leftIso != rightIso) {
            return leftIso - rightIso;
        }
        return numberFrom(left, "SPL-I\\d+S(\\d+)") - numberFrom(right, "SPL-I\\d+S(\\d+)");
    }

    private int spoolStatusRank(String status) {
        return PENDING.equalsIgnoreCase(status) ? 0 : 1;
    }
}
