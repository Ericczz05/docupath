package com.docupath.document;

public interface ObjectStorageService {

    void upload(String storageKey, byte[] content, String contentType);

    byte[] download(String storageKey);

    void delete(String storageKey);
}
