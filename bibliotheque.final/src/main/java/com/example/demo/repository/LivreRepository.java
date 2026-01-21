package com.example.demo.repository;
import com.example.demo.model.Livre;
import com.example.demo.model.Membre;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LivreRepository  extends JpaRepository<Livre, Long>
{  @Query("SELECT l FROM Livre l WHERE l.exemplairesDisponibles > 0")
List<Livre> findLivresDisponibles();

    List<Livre> findByCategorie(String categorie);

    List<Livre> findByTitreContaining(String titre);

    List<Livre> findByExemplairesDisponiblesGreaterThan(int nombre);

}
