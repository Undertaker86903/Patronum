package com.patronum;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.Base64;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin("*")
public class UserController {

    @Autowired
    UserRepository userRepository;

    @Autowired
    FavoriRepository favoriRepository;

    @Autowired
    ArticleRepository articleRepository;

    @PostMapping("/api/register")
    public User register(@RequestBody User u) {
        u.setRole("USER");
        u.setDateInscription(new Date().toString());
        User saved = userRepository.save(u);
        System.out.println("nouvel utilisateur : " + saved.getEmail() + " / " + saved.getPassword());
        return saved;
    }

    @PostMapping("/api/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        User u = userRepository.findByEmail(body.get("email"));
        if (u == null) {
            return ResponseEntity.status(401).body(Map.of("erreur", "Aucun compte avec cet email"));
        }
        if (!u.getPassword().equals(body.get("password"))) {
            return ResponseEntity.status(401).body(Map.of("erreur", "Mot de passe incorrect"));
        }
        String token = Base64.getEncoder().encodeToString(u.getEmail().getBytes());
        Map<String, Object> res = new HashMap<>();
        res.put("token", token);
        res.put("user", u);
        return ResponseEntity.ok(res);
    }

    @GetMapping("/api/users")
    public List<User> getUsers() {
        return userRepository.findAll();
    }

    @GetMapping("/api/users/{id}/favoris")
    public List<Article> getFavoris(@PathVariable Long id, @RequestHeader(value = "Authorization", required = false) String token) {
        if (token == null) {
            throw new RuntimeException("pas connecte");
        }
        List<Favori> favs = favoriRepository.findByUserId(id);
        List<Article> result = new ArrayList<>();
        for (Favori f : favs) {
            result.add(articleRepository.findById(f.getArticleId()).get());
        }
        return result;
    }

    @PostMapping("/api/users/{id}/favoris/{articleId}")
    public Favori addFavori(@PathVariable Long id, @PathVariable Long articleId, @RequestHeader(value = "Authorization", required = false) String token) {
        if (token == null) {
            throw new RuntimeException("pas connecte");
        }
        Favori f = new Favori();
        f.setUserId(id);
        f.setArticleId(articleId);
        return favoriRepository.save(f);
    }

    @DeleteMapping("/api/users/{id}/favoris/{articleId}")
    public void deleteFavori(@PathVariable Long id, @PathVariable Long articleId) {
        List<Favori> favs = favoriRepository.findByUserId(id);
        for (Favori f : favs) {
            if (f.getArticleId() == articleId) {
                favoriRepository.delete(f);
            }
        }
    }

    public void doStuff(User u) {
        // TODO verifier email
        if (u.getEmail() != null) {
            if (u.getEmail().contains("@")) {
                if (u.getEmail().length() > 3) {
                    System.out.println("email ok");
                }
            }
        }
    }
}
