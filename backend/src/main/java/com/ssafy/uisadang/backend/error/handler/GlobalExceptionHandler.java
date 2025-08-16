package com.ssafy.uisadang.backend.error.handler;

import com.ssafy.uisadang.backend.error.dto.ErrorResponse;
import com.ssafy.uisadang.backend.error.exception.MeetingNotFoundException;
import com.ssafy.uisadang.backend.error.exception.InvalidMeetingArgumentException;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingPathVariableException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.ServletRequestBindingException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.servlet.NoHandlerFoundException;

@ControllerAdvice
public class GlobalExceptionHandler {

   @ResponseStatus(HttpStatus.NOT_FOUND)
   @ExceptionHandler({ MeetingNotFoundException.class, EntityNotFoundException.class })
   public ResponseEntity<ErrorResponse> handleGMNotFound(RuntimeException ex) {
       ErrorResponse response = new ErrorResponse(
               ex.getMessage(), 404, "NOT_FOUND"
       );
       return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
   }

   @ExceptionHandler(NoHandlerFoundException.class)
   public ResponseEntity<ErrorResponse> handleNoHandlerFound(NoHandlerFoundException ex) {
       ErrorResponse response = new ErrorResponse(
               "요청한 리소스를 찾을 수 없습니다.",
               404,
               "NOT_FOUND"
       );
       return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
   }

   @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
   public ResponseEntity<ErrorResponse> handleMethodNotSupported(HttpRequestMethodNotSupportedException ex) {
       ErrorResponse response = new ErrorResponse(
               "허용되지 않은 HTTP 메서드입니다.",
               405,
               "METHOD_NOT_ALLOWED"
       );
       return ResponseEntity.status(HttpStatus.METHOD_NOT_ALLOWED).body(response);
   }

   @ExceptionHandler(InvalidMeetingArgumentException.class)
   public ResponseEntity<ErrorResponse> handleInvalidArgument(InvalidMeetingArgumentException ex) {
       ErrorResponse response = new ErrorResponse(
               ex.getMessage(), 400, "INVALID_ARGUMENT"
       );
       return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
   }

   @ExceptionHandler(DataIntegrityViolationException.class)
   public ResponseEntity<ErrorResponse> handleDataIntegrity(DataIntegrityViolationException ex) {
       ErrorResponse response = new ErrorResponse(
               "데이터 무결성 제약 위반: " + ex.getMostSpecificCause().getMessage(),
               409, "DATA_INTEGRITY_VIOLATION"
       );
       return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
   }

   @ExceptionHandler(DuplicateKeyException.class)
   public ResponseEntity<ErrorResponse> handleDuplicateKey(DuplicateKeyException ex) {
       ErrorResponse response = new ErrorResponse(
               "중복된 값이 존재합니다.",
               409, "DUPLICATE_KEY"
       );
       return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
   }

   @ExceptionHandler(MethodArgumentNotValidException.class)
   public ResponseEntity<ErrorResponse> handleValidation(MethodArgumentNotValidException ex) {
       String msg = ex.getBindingResult()
               .getFieldErrors().stream()
               .map(e -> e.getField() + ": " + e.getDefaultMessage())
               .findFirst().orElse("파라미터 검증 오류");
       ErrorResponse response = new ErrorResponse(
               msg, 400, "VALIDATION_ERROR"
       );
       return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
   }

   @ExceptionHandler(AccessDeniedException.class)
   public ResponseEntity<ErrorResponse> handleAccessDenied(AccessDeniedException ex) {
       ErrorResponse response = new ErrorResponse(
               "접근 권한이 없습니다.", 403, "ACCESS_DENIED"
       );
       return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
   }

   @ExceptionHandler(AuthenticationException.class)
   public ResponseEntity<ErrorResponse> handleAuth(AuthenticationException ex) {
       ErrorResponse response = new ErrorResponse(
               "인증이 필요합니다.", 401, "UNAUTHORIZED"
       );
       return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
   }

   @ExceptionHandler(IllegalArgumentException.class)
   public ResponseEntity<ErrorResponse> handleIllegalArgumentException(IllegalArgumentException ex) {
       ErrorResponse response = new ErrorResponse(
               ex.getMessage(), 400, "BAD_REQUEST"
       );
       return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
   }
   
    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ErrorResponse> handleMissingServletRequestParameter(MissingServletRequestParameterException ex) {
        ErrorResponse response = new ErrorResponse(
                "필수 요청 파라미터가 누락되었습니다: " + ex.getParameterName(),
                400,
                "MISSING_PARAMETER"
        );
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @ExceptionHandler(MissingPathVariableException.class)
    public ResponseEntity<ErrorResponse> handleMissingPathVariable(MissingPathVariableException ex) {
        ErrorResponse response = new ErrorResponse(
                "필수 경로 변수(" + ex.getVariableName() + ")가 누락되었습니다.",
                400,
                "MISSING_PATH_VARIABLE"
        );
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @ExceptionHandler(MissingServletRequestPartException.class)
    public ResponseEntity<ErrorResponse> handleMissingServletRequestPart(MissingServletRequestPartException ex) {
        ErrorResponse response = new ErrorResponse(
                "필수 파일/파트가 누락되었습니다: " + ex.getRequestPartName(),
                400,
                "MISSING_REQUEST_PART"
        );
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    public ResponseEntity<ErrorResponse> handleMediaTypeNotSupported(HttpMediaTypeNotSupportedException ex) {
        ErrorResponse response = new ErrorResponse(
                "지원하지 않는 미디어 타입입니다.",
                415,
                "UNSUPPORTED_MEDIA_TYPE"
        );
        return ResponseEntity.status(HttpStatus.UNSUPPORTED_MEDIA_TYPE).body(response);
    }

    @ExceptionHandler(ServletRequestBindingException.class)
    public ResponseEntity<ErrorResponse> handleServletRequestBinding(ServletRequestBindingException ex) {
        ErrorResponse response = new ErrorResponse(
                "요청 바인딩 오류: " + ex.getMessage(),
                400,
                "REQUEST_BINDING_ERROR"
        );
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

//    @ExceptionHandler(Exception.class)
//    public ResponseEntity<ErrorResponse> handleGeneralException(Exception ex) {
//        ErrorResponse response = new ErrorResponse(
//                "내부 서버 오류", 500, "INTERNAL_SERVER_ERROR"
//        );
//        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
//    }
}
