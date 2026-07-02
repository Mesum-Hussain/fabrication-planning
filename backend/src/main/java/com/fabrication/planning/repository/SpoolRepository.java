package com.fabrication.planning.repository;

import com.fabrication.planning.model.Spool;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SpoolRepository extends JpaRepository<Spool, Long> {
    Spool findBySpoolNo(String spoolNo);

    List<Spool> findByStatus(String status);

    List<Spool> findByIsoId(Long isoId);

    long countByIsoId(Long isoId);
}
