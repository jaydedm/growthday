package com.growthday.growthday.utils.graphql

interface CustomGraphQLOperation {
    var document: String
    fun buildDocument(): String
}
