package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.GetDelphiJWTReturnType
import com.google.common.reflect.TypeToken
import com.growthday.services.api.GrowthDayAPI

suspend fun getToken(): String? {
    val operationName = "getDelphiJWT"
    val document = """
        query GetDelphiJWT {
            $operationName {
                token
            }
        }
    """.trimIndent()

    val request = SimpleGraphQLRequest<DelphiTokenResponse>(
        document,
        mapOf(),
        object : TypeToken<DelphiTokenResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)?.getDelphiJWT?.token
}

data class DelphiTokenResponse(val getDelphiJWT: GetDelphiJWTReturnType)
