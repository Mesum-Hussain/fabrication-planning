package com.fabrication.planning.repository;

import com.fabrication.planning.model.MaterialStock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface MaterialStockRepository extends JpaRepository<MaterialStock, Long> {
    @Query("SELECT m.code FROM MaterialStock m")
    List<String> findAllCodes();
}
