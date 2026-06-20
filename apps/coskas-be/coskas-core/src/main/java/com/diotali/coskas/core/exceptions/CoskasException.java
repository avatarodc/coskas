package com.diotali.coskas.core.exceptions;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public class CoskasException extends RuntimeException {
    private final int code;
    private final String status;
    private final String message;

    public CoskasException(ExceptionCode exceptionCode) {
        this.code = exceptionCode.getCode();
        this.message = exceptionCode.getMessage();
        this.status = exceptionCode.getStatus();
    }

    public CoskasException(int code, String status, String message) {
        this.code = code;
        this.status = status;
        this.message = message;
    }

    public CoskasException(String message) {
        this.code = HttpStatus.INTERNAL_SERVER_ERROR.value();
        this.status = HttpStatus.INTERNAL_SERVER_ERROR.name();
        this.message = message;
    }
}
