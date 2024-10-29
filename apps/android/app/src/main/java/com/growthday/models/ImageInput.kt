package com.growthday.models

data class ImageInput(
    val height: Int?,
    val width: Int?,
    val url: String,
    val cdnId: String? = null
)
