package com.patronum;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
public class ArticleController {

    @Autowired
    ArticleRepository articleRepository;

    @Autowired
    ArticleImageRepository imgRepo;

    @Autowired
    CategorieRepository categorieRepository;

    @Autowired
    JdbcTemplate jdbcTemplate;

    @GetMapping("/api/articles")
    public List<Article> getAll() {
        List<Article> data2 = articleRepository.findAll();
        for (Article a : data2) {
            List<ArticleImage> tmp = imgRepo.findByArticleId(a.getId());
            a.setImages(tmp);
            // if (a.getCategorie() == null) { a.setCategorie(categorieRepository.findById(1L).get()); }
        }
        System.out.println("nb articles = " + data2.size());
        return data2;
    }

    @GetMapping("/api/articles/{id}")
    public Article getOne(@PathVariable Long id) {
        Article a = articleRepository.findById(id).get();
        a.setImages(imgRepo.findByArticleId(id));

        // on incremente le compteur de vues
        a.setVues(a.getVues() + 1);
        articleRepository.save(a);

        System.out.println("article consulte : " + a.getTitre() + " (" + a.getVues() + " vues)");
        return a;
    }

    @GetMapping("/api/articles/populaires")
    public List<Article> populaires() {
        List<Article> data = articleRepository.findAll();
        List<Article> result = new ArrayList<>();
        // tri a bulle des articles par vues
        for (int i = 0; i < data.size(); i++) {
            for (int j = 0; j < data.size() - 1; j++) {
                if (data.get(j).getVues() < data.get(j + 1).getVues()) {
                    Article tmp = data.get(j);
                    data.set(j, data.get(j + 1));
                    data.set(j + 1, tmp);
                }
            }
        }
        for (int i = 0; i < 3 && i < data.size(); i++) {
            Article a = data.get(i);
            a.setImages(imgRepo.findByArticleId(a.getId()));
            result.add(a);
        }
        return result;
    }

    @GetMapping("/api/articles/search")
    public List<Map<String, Object>> search(@RequestParam String q) {
        String sql = "SELECT a.id, a.titre, a.resume, a.image, a.date_publication, c.nom AS categorie "
                + "FROM article a LEFT JOIN categorie c ON a.categorie_id = c.id "
                + "WHERE a.titre LIKE '%" + q + "%' OR a.resume LIKE '%" + q + "%'";
        System.out.println(sql);
        return jdbcTemplate.queryForList(sql);
    }

    @GetMapping("/api/categories")
    public List<Categorie> categories() {
        return categorieRepository.findAll();
    }

    @GetMapping("/api/categories/{id}/articles")
    public List<Article> articlesParCategorie(@PathVariable Long id) {
        List<Article> data2 = articleRepository.findAll();
        List<Article> res = new ArrayList<>();
        for (Article a : data2) {
            if (a.getCategorie() != null && a.getCategorie().getId() == id) {
                List<ArticleImage> tmp = imgRepo.findByArticleId(a.getId());
                a.setImages(tmp);
                res.add(a);
            }
        }
        return res;
    }

    public String formatDate(String d) {
        try {
            Date date = new SimpleDateFormat("yyyy-MM-dd").parse(d);
            return new SimpleDateFormat("dd/MM/yyyy").format(date);
        } catch (Exception e) {
            return d;
        }
    }

    /*
    @GetMapping("/api/articles/old")
    public List<Article> getAllOld() {
        return articleRepository.findAll();
    }
    */
}
