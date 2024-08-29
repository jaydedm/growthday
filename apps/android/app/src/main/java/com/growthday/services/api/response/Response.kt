package com.growthday.services.api.response

sealed class Response<out T> {
    data object Submitting: Response<Nothing>()
    data object Loading: Response<Nothing>()
    data class Success<out T>(val data: T) : Response<T>()
    data class Error(val exception: Throwable) : Response<Nothing>()
}
