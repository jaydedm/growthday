package com.growthday.extensions

import com.amplifyframework.core.model.LazyModelList
import com.amplifyframework.core.model.LoadedModelList
import com.amplifyframework.core.model.PaginationToken
import com.amplifyframework.datastore.generated.model.CourseCertificate
import com.amplifyframework.datastore.generated.model.UserProfile

suspend fun UserProfile.loadCertificates(nextToken: PaginationToken? = null): Pair<List<CourseCertificate>, PaginationToken?> {
    val userCerts = certificates
    return when (userCerts) {
        is LoadedModelList -> {
            Pair(userCerts.items, null)
        }

        is LazyModelList -> {
            val page = userCerts.fetchPage(nextToken)
            Pair(page.items, page.nextToken)
        }
    }
}
