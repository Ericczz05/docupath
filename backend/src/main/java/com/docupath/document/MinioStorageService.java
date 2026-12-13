package com.docupath.document;

import com.docupath.common.ApiException;
import io.minio.BucketExistsArgs;
import io.minio.GetObjectArgs;
import io.minio.MakeBucketArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import io.minio.RemoveObjectArgs;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.concurrent.atomic.AtomicBoolean;

@Slf4j
@Service
public class MinioStorageService implements ObjectStorageService {

    private final MinioClient minioClient;
    private final String bucket;
    private final AtomicBoolean bucketReady = new AtomicBoolean(false);

    public MinioStorageService(
            MinioClient minioClient,
            @Value("${app.minio.bucket}") String bucket
    ) {
        this.minioClient = minioClient;
        this.bucket = bucket;
    }

    @Override
    public void upload(String storageKey, byte[] content, String contentType) {
        ensureBucket();
        try (InputStream stream = new ByteArrayInputStream(content)) {
            minioClient.putObject(PutObjectArgs.builder()
                    .bucket(bucket)
                    .object(storageKey)
                    .stream(stream, content.length, -1)
                    .contentType(contentType)
                    .build());
        } catch (Exception ex) {
            log.error("Failed to upload object {} to MinIO bucket {}", storageKey, bucket, ex);
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể lưu tệp lên kho lưu trữ");
        }
    }

    @Override
    public byte[] download(String storageKey) {
        try (InputStream stream = minioClient.getObject(GetObjectArgs.builder()
                .bucket(bucket)
                .object(storageKey)
                .build())) {
            return stream.readAllBytes();
        } catch (Exception ex) {
            log.error("Failed to download object {} from MinIO bucket {}", storageKey, bucket, ex);
            throw new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy tệp trên kho lưu trữ");
        }
    }

    @Override
    public void delete(String storageKey) {
        try {
            minioClient.removeObject(RemoveObjectArgs.builder()
                    .bucket(bucket)
                    .object(storageKey)
                    .build());
        } catch (Exception ex) {
            log.error("Failed to delete object {} from MinIO bucket {}", storageKey, bucket, ex);
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể xóa tệp khỏi kho lưu trữ");
        }
    }

    private void ensureBucket() {
        if (bucketReady.get()) {
            return;
        }
        try {
            boolean exists = minioClient.bucketExists(BucketExistsArgs.builder().bucket(bucket).build());
            if (!exists) {
                minioClient.makeBucket(MakeBucketArgs.builder().bucket(bucket).build());
            }
            bucketReady.set(true);
        } catch (Exception ex) {
            log.error("Failed to verify MinIO bucket {}", bucket, ex);
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể kết nối kho lưu trữ MinIO");
        }
    }
}
