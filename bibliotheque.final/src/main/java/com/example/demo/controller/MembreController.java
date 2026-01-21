package com.example.demo.controller;

import com.example.demo.model.Membre;
import com.example.demo.service.MembreService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/membres")
@CrossOrigin(origins = "*")
public class MembreController {

    @Autowired
    private MembreService membreService;

    // GET - Liste complète
    @GetMapping
    public List<Membre> getAllMembres() {
        return membreService.getAllMembres();
    }

    // GET - Recherche par id
    @GetMapping("/{id}")
    public Membre getMembreById(@PathVariable Long id) {
        return membreService.getMembreById(id);
    }

    // GET - Membres actifs
    @GetMapping("/actifs")
    public List<Membre> getMembresActifs() {
        return membreService.getMembresActifs();
    }

    // GET - Recherche par nom
    @GetMapping("/nom/{nom}")
    public List<Membre> getMembresByNom(@PathVariable String nom) {
        return membreService.getMembresByNom(nom);
    }

    // POST - Créer un membre
    @PostMapping
    public Membre createMembre(@RequestBody Membre membre) {
        return membreService.createMembre(membre);
    }
}
