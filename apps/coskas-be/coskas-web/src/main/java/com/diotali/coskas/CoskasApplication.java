package com.diotali.coskas;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.web.servlet.support.SpringBootServletInitializer;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication(scanBasePackages = "com.diotali.coskas")
@EnableCaching
@EnableAsync
@EnableScheduling
public class CoskasApplication extends SpringBootServletInitializer {

    public static void main(String[] args) {
        SpringApplication.run(CoskasApplication.class, args);
    }
}
