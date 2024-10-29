package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.CdnAssetDeleteResponse
import com.amplifyframework.datastore.generated.model.CdnAssetUploadResponse
import com.google.common.reflect.TypeToken
import com.growthday.services.api.GrowthDayAPI

suspend fun createCdnImage(filename: String, partitionId: String): CdnAssetUploadResponse? {
    val operationName = "createCdnImage"
    val document = """
        mutation CreateCdnImage(${'$'}filename: String!, ${'$'}partitionId: String!) {
          $operationName(filename: ${'$'}filename, partitionId: ${'$'}partitionId) {
            cdnUrl
            id
            uploadUrl
            uploadUrlExpiration
            uploadUrlRequestMethod
          }
        }
    """.trimIndent()

    val variables = mapOf(
        "filename" to filename,
        "partitionId" to partitionId
    )

    val request = SimpleGraphQLRequest<CdnUploadResponse>(
        document,
        variables,
        object : TypeToken<CdnUploadResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)?.createCdnImage
}

data class CdnUploadResponse(
    val createCdnImage: CdnAssetUploadResponse?,
)

suspend fun removeCdnImage(id: String): CdnAssetDeleteResponse? {
    val operationName = "deleteCdnImage"
    val document = """
        mutation DeleteCdnImage(${'$'}id: String!) {
          $operationName(id: ${'$'}id) {
            id
          }
        }
    """.trimIndent()

    val request = SimpleGraphQLRequest<CdnRemoveResponse>(
        document,
        mapOf("id" to id),
        object : TypeToken<CdnRemoveResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.deleteCdnImage
}

data class CdnRemoveResponse(
    val deleteCdnImage: CdnAssetDeleteResponse?,
)
