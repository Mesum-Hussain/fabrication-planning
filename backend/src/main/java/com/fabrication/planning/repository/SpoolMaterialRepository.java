package com.fabrication.planning.repository;

import com.fabrication.planning.model.SpoolMaterial;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SpoolMaterialRepository extends JpaRepository<SpoolMaterial, Long> {
    List<SpoolMaterial> findBySpoolId(Long spoolId);

    List<SpoolMaterial> findByMaterialId(Long materialId);

    long countBySpoolId(Long spoolId);
}
