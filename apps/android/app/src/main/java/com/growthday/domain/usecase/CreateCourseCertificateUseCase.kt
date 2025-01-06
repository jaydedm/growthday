package com.growthday.domain.usecase

import com.amplifyframework.datastore.generated.model.CourseCertificate
import com.growthday.domain.repository.CourseCertificateRepository
import com.growthday.domain.repository.UserRepository
import com.growthday.services.api.response.Response
import javax.inject.Inject

class CreateCourseCertificateUseCase @Inject constructor(
    private val courseCertificateRepository: CourseCertificateRepository,
    private val userRepository: UserRepository
) {
    suspend fun invoke(entityId: String): CourseCertificate? {
        var certificate: CourseCertificate? = null
        userRepository.getUserProfile().collect {
            if (it is Response.Success) {
                val displayName = it.data.displayName
                certificate = courseCertificateRepository.create(
                    entityId,
                    displayName
                )
            }
        }
        return certificate
    }
}
