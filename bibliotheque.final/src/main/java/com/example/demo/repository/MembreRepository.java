package com.example.demo.repository;
import com.example.demo.model.Membre;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MembreRepository extends JpaRepository<Membre, Long> {
    List<Membre> findByNom(String nom);
    List<Membre> findByActifTrue();
}

