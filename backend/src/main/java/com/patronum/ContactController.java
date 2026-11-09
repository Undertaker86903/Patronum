package com.patronum;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;

@RestController
@CrossOrigin(origins = "*")
public class ContactController {

    @Autowired
    MessageRepo repo;

    @PostMapping("/api/contact")
    public MessageContact envoyer(@RequestBody MessageContact m) {
        m.setDate(new SimpleDateFormat("dd/MM/yyyy HH:mm").format(new Date()));
        System.out.println("nouveau message de " + m.getEmail() + " : " + m.getMessage());
        return repo.save(m);
    }

    @GetMapping("/api/contact")
    public List<MessageContact> tous() {
        return repo.findAll();
    }
}
