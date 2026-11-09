package com.patronum;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ArticleService {

    @Autowired
    ArticleRepository articleRepository;

    // TODO : deplacer la logique du controller ici
    public List<Article> getAll() {
        return articleRepository.findAll();
    }

    /*
    public Article getById(Long id) {
        Article a = articleRepository.findById(id).orElse(null);
        if (a == null) {
            return null;
        }
        return a;
    }
    */
}
