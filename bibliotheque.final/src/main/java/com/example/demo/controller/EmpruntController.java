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

    @GetMapping
    public List<Emprunt> getAllEmprunts() {
        return empruntService.getAllEmprunts();
    }

    @GetMapping("/id/{id}")
    public Emprunt getEmpruntById(@PathVariable Long id) {
        return empruntService.getEmpruntById(id);
    }

    @GetMapping("/encours")
    public List<Emprunt> getEmpruntsEnCours() {
        return empruntService.getEmpruntsEnCours();
    }

    @GetMapping("/retard")
    public List<Emprunt> getEmpruntsEnRetard() {
        return empruntService.getEmpruntsEnRetard();
    }

    @GetMapping("/membres/{idMembre}")
    public List<Emprunt> getEmpruntsByMembre(@PathVariable Long idMembre) {
        return empruntService.getEmpruntsByMembre(idMembre);
    }

    @PostMapping
    public Emprunt createEmprunt(@RequestBody Emprunt emprunt) {
        return empruntService.createEmprunt(emprunt);
    }
}
