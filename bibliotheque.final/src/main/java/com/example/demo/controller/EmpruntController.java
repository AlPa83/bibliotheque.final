package com.example.demo.controller;

import com.example.demo.model.Emprunt;
import com.example.demo.service.EmpruntService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/emprunts")
@CrossOrigin(origins = "*")
public class EmpruntController {

    @Autowired
    private EmpruntService empruntService;

    // GET - Liste complète
    @GetMapping
    public List<Emprunt> getAllEmprunts() {
        return empruntService.getAllEmprunts();
    }

    // GET - Recherche par id
    @GetMapping("/{id}")
    public Emprunt getEmpruntById(@PathVariable Long id) {
        return empruntService.getEmpruntById(id);
    }

    // GET - Emprunts en cours
    @GetMapping("/encours")
    public List<Emprunt> getEmpruntsEnCours() {
        return empruntService.getEmpruntsEnCours();
    }

    // GET - Emprunts en retard
    @GetMapping("/retard")
    public List<Emprunt> getEmpruntsEnRetard() {
        return empruntService.getEmpruntsEnRetard();
    }

    // GET - Emprunts d’un membre spécifique
    @GetMapping("/membres/{membreId}")
    public List<Emprunt> getEmpruntsByMembre(@PathVariable Long membreId) {
        return empruntService.getEmpruntsByMembre(membreId);
    }

    // POST - Créer un emprunt
    @PostMapping
    public Emprunt createEmprunt(@RequestBody Emprunt emprunt) {
        return empruntService.createEmprunt(emprunt);
    }
}
