package com.diotali.coskas.core.commons;

import com.diotali.coskas.core.exceptions.ExceptionCode;
import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public class ResponseObject<T> {
    private final int code;
    private final String status;
    private final String message;
    private T data;

    public ResponseObject(ExceptionCode exceptionCode, T data) {
        this.code = exceptionCode.getCode();
        this.status = exceptionCode.getStatus();
        this.message = exceptionCode.getMessage();
        this.data = data;
    }

    public ResponseObject(ExceptionCode exceptionCode) {
        this.code = exceptionCode.getCode();
        this.status = exceptionCode.getStatus();
        this.message = exceptionCode.getMessage();
    }

    public ResponseObject(int code, String status, String message) {
        this.code = code;
        this.status = status;
        this.message = message;
    }

    public ResponseObject(String message, int code, String status, T data) {
        this.message = message;
        this.code = code;
        this.status = status;
        this.data = data;
    }

    public static <T> ResponseObject<T> ok(String message, T data) {
        return new ResponseObject<>(message, HttpStatus.OK.value(), HttpStatus.OK.name(), data);
    }

    public static <T> ResponseObject<T> ok(T data) {
        return new ResponseObject<>(ExceptionCode.SUCCESS, data);
    }
}
