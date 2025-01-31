package com.growthday.domain.usecase

import com.amplifyframework.datastore.generated.model.CourseCertificate
import com.growthday.domain.repository.CourseCertificateRepository
import javax.inject.Inject

class GetCourseCertificateUseCase @Inject constructor(
    private val courseCertificateRepository: CourseCertificateRepository
) {
    suspend fun invoke(courseTitle: String): CourseCertificate? {
        return courseCertificateRepository.getBy(courseTitle)
    }
}
