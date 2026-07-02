package com.fabrication.planning.repository;

import com.fabrication.planning.model.Iso;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface IsoRepository extends JpaRepository<Iso, Long> {
    boolean existsByIsoNo(String isoNo);

    @Query("SELECT i.isoNo FROM Iso i")
    List<String> findAllIsoNos();
}
