package com.example.demo.service;

import com.example.demo.model.Emprunt;
import com.example.demo.repository.EmpruntRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class EmpruntService {

    @Autowired
    private EmpruntRepository empruntRepository;

    // GET - Liste complète
    public List<Emprunt> getAllEmprunts() {
        return empruntRepository.findAll();
    }

    // GET - Recherche par id
    public Emprunt getEmpruntById(Long id) {
        return empruntRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Emprunt non trouvé avec id : " + id)
                );
    }

    // GET - Emprunts en cours
    public List<Emprunt> getEmpruntsEnCours() {
        return empruntRepository.findByDateRetourEffectiveIsNull();
    }

    // GET - Emprunts en retard
    public List<Emprunt> getEmpruntsEnRetard() {
        return empruntRepository
                .findByDateRetourEffectiveIsNullAndDateRetourPrevueBefore(LocalDate.now());
    }

    // GET - Emprunts d’un membre spécifique
    public List<Emprunt> getEmpruntsByMembre(Long membreId) {
        return empruntRepository.findByMembreId(membreId);
    }

    // POST - Créer un emprunt
    public Emprunt createEmprunt(Emprunt emprunt) {
        return empruntRepository.save(emprunt);
    }
}
