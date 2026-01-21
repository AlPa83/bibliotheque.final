package com.example.demo.controller;

import com.example.demo.model.Livre;
import com.example.demo.service.LivreService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/livres")
@CrossOrigin(origins = "*")
public class LivreController {

    @Autowired
    private LivreService livreService;

    // GET - Liste complète
    @GetMapping
    public List<Livre> getAllLivres() {
        return livreService.getAllLivres();
    }

    // GET - Recherche par id
    @GetMapping("/{id}")
    public Optional<Livre> getLivreById(@PathVariable Long id) {
        return livreService.getLivreById(id);
    }

    // GET - Livres disponibles
    @GetMapping("/disponibles")
    public List<Livre> getLivresDisponibles() {
        return livreService.getLivresDisponibles();
    }

    // GET - Recherche par catégorie
    @GetMapping("/categorie/{categorie}")
    public List<Livre> getLivresByCategorie(@PathVariable String categorie) {
        return livreService.getLivresByCategorie(categorie);
    }

    // POST - Créer un livre
    @PostMapping
    public Livre createLivre(@RequestBody Livre livre) {
        return livreService.createLivre(livre);
    }
}
