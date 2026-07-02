package com.fabrication.planning.repository;

import com.fabrication.planning.model.BatchSpool;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BatchSpoolRepository extends JpaRepository<BatchSpool, Long> {
    List<BatchSpool> findByBatchId(Long batchId);
}
