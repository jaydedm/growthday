package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.CompleteProfileReturnType
import com.google.gson.reflect.TypeToken
import com.growthday.services.api.GrowthDayAPI

suspend fun completeProfile(
    givenName: String?,
    familyName: String?,
    phoneNumber: String?,
): CompleteProfileReturnType? {
    val document = """
            mutation CompleteProfile(
                ${'$'}family_name: String,
                ${'$'}given_name: String,
                ${'$'}phone_number: String,
            ) {
                completeProfile(family_name: ${'$'}family_name, given_name: ${'$'}given_name, phone_number: ${'$'}phone_number) {
                    family_name,
                    given_name,
                    phone_number
                }
            }
        """.trimIndent()

    val variables = mapOf(
        "family_name" to familyName,
        "given_name" to givenName,
        "phone_number" to phoneNumber
    )
    val request = SimpleGraphQLRequest<CognitoUserResponse>(
        document,
        variables,
        object : TypeToken<CognitoUserResponse>() {}.type,
        GsonVariablesSerializer()
    )

    val res = GrowthDayAPI.mutate(request)
    return res?.completeProfile
}

data class CognitoUserResponse(
    val completeProfile: CompleteProfileReturnType
)
