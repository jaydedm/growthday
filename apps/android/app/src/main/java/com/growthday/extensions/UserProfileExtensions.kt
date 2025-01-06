package com.growthday.extensions

import com.amplifyframework.core.model.LazyModelList
import com.amplifyframework.core.model.LoadedModelList
import com.amplifyframework.datastore.generated.model.CourseCertificate
import com.amplifyframework.datastore.generated.model.UserProfile

suspend fun UserProfile.loadCertifications(): List<CourseCertificate> {
    var loadedCertificates = mutableListOf<CourseCertificate>()
    val userCerts = certificates
    when (userCerts) {
        is LoadedModelList -> {
            loadedCertificates.addAll(userCerts.items)
        }

        is LazyModelList -> {
            var page = userCerts.fetchPage()
            loadedCertificates.addAll(page.items)
            while (page.hasNextPage) {
                val nextToken = page.nextToken
                page = userCerts.fetchPage(nextToken)
                loadedCertificates.addAll(page.items)
            }
        }
    }
    return loadedCertificates
}
