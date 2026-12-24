package com.nhom.cinema.exception;

/** Bọc SQLException (checked) thành unchecked để ném lên tầng trên. */
public class DataAccessFailureException extends RuntimeException {
    public DataAccessFailureException(String message, Throwable cause) {
        super(message, cause);
    }
}
