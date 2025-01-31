package com.growthday.services.repository

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.CourseCertificate
import com.amplifyframework.kotlin.core.Amplify
import com.google.common.reflect.TypeToken
import com.growthday.domain.repository.CourseCertificateRepository
import com.growthday.services.api.GrowthDayAPI
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class CourseCertificateRepositoryImpl @Inject constructor() : CourseCertificateRepository {

    override suspend fun getBy(courseTitle: String): CourseCertificate? {
        val owner = Amplify.Auth.getCurrentUser().userId
        val document = """
        query (${'$'}entityId: String!, ${'$'}owner: String!) {
            getCourseCertificate(entityId: ${'$'}entityId, owner: ${'$'}owner) {
                createdAt
                image {
                  cdnId
                  height
                  url
                  width
                }
                entityId
                userProfileId
                owner
            }
        }
        """.trimIndent()

        val variables = mapOf(
            "entityId" to courseTitle,
            "owner" to owner
        )

        val request = SimpleGraphQLRequest<CourseCertificate>(
            document,
            variables,
            object : TypeToken<CourseCertificate>() {}.type,
            GsonVariablesSerializer()
        )

        return GrowthDayAPI.query(request)
    }

    override suspend fun list(limit: Int, nextToken: String?): List<CourseCertificate> {
        val owner = Amplify.Auth.getCurrentUser().userId
        val document = """
            query (${'$'}owner: String!, ${'$'}limit: Int, ${'$'}nextToken: String) {
                listCourseCertificateByOwner(owner: ${'$'}owner, limit: ${'$'}limit, nextToken: ${'$'}nextToken) {
                    items {
                      createdAt
                      entityId
                      userProfileId
                      owner
                      updatedAt
                      image {
                        cdnId
                        height
                        url
                        width
                      }
                    }
                    nextToken
                }
            }
        """.trimMargin()

        val variables = mapOf(
            "owner" to owner,
            "limit" to limit,
            "nextToken" to nextToken
        )

        val request = SimpleGraphQLRequest<List<CourseCertificate>>(
            document,
            variables,
            object : TypeToken<List<CourseCertificate>>() {}.type,
            GsonVariablesSerializer()
        )

        return GrowthDayAPI.query(request) ?: emptyList()
    }

    override suspend fun create(
        entityId: String,
        userDisplayName: String
    ): CourseCertificate? {
        val document = """
            mutation GenerateCourseCertificate(${'$'}entityId: String!, ${'$'}fullName: String!) {
                generateCourseCertificate(entityId: ${'$'}entityId, fullName: ${'$'}fullName) {
                    entityId
                    owner
                    userProfileId
                    image {
                      cdnId
                      height
                      url
                      width
                    }
                    createdAt
                }
            }
        """.trimIndent()

        val variables = mapOf(
            "entityId" to entityId,
            "fullName" to userDisplayName
        )

        val request = SimpleGraphQLRequest<CourseCertificate>(
            document,
            variables,
            object : TypeToken<CourseCertificate>() {}.type,
            GsonVariablesSerializer()
        )

        return GrowthDayAPI.mutate(request)
    }
}
