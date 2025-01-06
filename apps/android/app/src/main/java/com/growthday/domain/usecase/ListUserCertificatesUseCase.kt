package com.growthday.domain.usecase

import com.amplifyframework.datastore.generated.model.CourseCertificate
import com.growthday.domain.repository.CourseCertificateRepository
import javax.inject.Inject

class ListUserCertificatesUseCase @Inject constructor(
    private val courseCertificateRepository: CourseCertificateRepository
) {
    suspend fun invoke(): List<CourseCertificate> {
        return courseCertificateRepository.list()
    }
}
