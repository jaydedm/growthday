package com.growthday.domain.repository

import com.growthday.enums.ParameterStoreKey

interface StatsigRepository {
    suspend fun configure()
    suspend fun identify(userId: String, email: String?)
    fun store(key: ParameterStoreKey): String
}
