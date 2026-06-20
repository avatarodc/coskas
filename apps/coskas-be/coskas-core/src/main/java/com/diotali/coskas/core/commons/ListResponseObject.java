package com.diotali.coskas.core.commons;

import com.diotali.coskas.core.exceptions.ExceptionCode;
import lombok.Getter;

import java.util.List;

@Getter
public class ListResponseObject<T> {
    private final int code;
    private final String status;
    private final String message;
    private final List<T> items;
    private final int totalPages;
    private final long totalItems;

    public ListResponseObject(ExceptionCode exceptionCode, List<T> items, int totalPages, long totalItems) {
        this.code = exceptionCode.getCode();
        this.status = exceptionCode.getStatus();
        this.message = exceptionCode.getMessage();
        this.items = items;
        this.totalPages = totalPages;
        this.totalItems = totalItems;
    }

    public static <T> ListResponseObject<T> ok(List<T> items, int totalPages, long totalItems) {
        return new ListResponseObject<>(ExceptionCode.SUCCESS, items, totalPages, totalItems);
    }
}
