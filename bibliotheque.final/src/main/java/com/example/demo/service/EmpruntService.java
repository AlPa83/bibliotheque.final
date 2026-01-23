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

    public List<Emprunt> getAllEmprunts() {
        return empruntRepository.findAll();
    }

    public Emprunt getEmpruntById(Long id) {
        return empruntRepository.findById(id).orElse(null);
    }

    public List<Emprunt> getEmpruntsEnCours() {
        return empruntRepository.findByDateRetourEffectiveIsNull();
    }

    public List<Emprunt> getEmpruntsEnRetard() {
        return empruntRepository
                .findByDateRetourEffectiveIsNullAndDateRetourPrevueBefore(LocalDate.now());
    }


    public List<Emprunt> getEmpruntsByMembre(Long idMembre) {
        return empruntRepository.findByMembreId(idMembre);
    }

    public Emprunt createEmprunt(Emprunt emprunt) {
        return empruntRepository.save(emprunt);
    }
}
