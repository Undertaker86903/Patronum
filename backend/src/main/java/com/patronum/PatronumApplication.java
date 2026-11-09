package com.patronum;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class PatronumApplication {

	public static void main(String[] args) {
		SpringApplication.run(PatronumApplication.class, args);
		System.out.println("============ PATRONUM DEMARRE ============");
	}

}
