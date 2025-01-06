package com.growthday.domain.repository

import com.amplifyframework.datastore.generated.model.CourseCertificate

interface CourseCertificateRepository {
    suspend fun getBy(courseId: String): CourseCertificate?
    suspend fun list(limit: Int = 10, nextToken: String? = null): List<CourseCertificate>
    suspend fun create(entityId: String, userDisplayName: String): CourseCertificate?
}
