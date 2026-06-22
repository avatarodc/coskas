package com.diotali.coskas.manager.dtos;

import lombok.Data;

import java.time.LocalDate;

@Data
public class GenererCotisationsRequest {

    private LocalDate dateEcheance;
}
