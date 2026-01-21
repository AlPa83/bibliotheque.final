package com.example.demo.service;

import com.example.demo.model.Membre;
import com.example.demo.repository.MembreRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MembreService {

    @Autowired
    private MembreRepository membreRepository;

    public List<Membre> getAllMembres() {
        return membreRepository.findAll();
    }

    public Membre getMembreById(Long id) {
        return membreRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Membre non trouvé avec id : " + id)
                );
    }

    public List<Membre> getMembresActifs() {
        return membreRepository.findByActifTrue();
    }

    public List<Membre> getMembresByNom(String nom) {
        return membreRepository.findByNom(nom);
    }

    public Membre createMembre(Membre membre) {
        return membreRepository.save(membre);
    }
}
