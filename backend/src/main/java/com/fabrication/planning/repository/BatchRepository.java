package com.fabrication.planning.repository;

import com.fabrication.planning.model.Batch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface BatchRepository extends JpaRepository<Batch, Long> {
    @Query("SELECT b.batchNo FROM Batch b")
    List<String> findAllBatchNos();
}
