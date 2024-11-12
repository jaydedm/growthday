package com.growthday.models.room.converters

import androidx.room.TypeConverter
import com.amplifyframework.datastore.generated.model.CdnImage
import com.google.gson.Gson

class CdnImageConverter {
    private val gson = Gson()

    @TypeConverter
    fun fromCdnImage(cdnImage: CdnImage?): String? {
        return cdnImage?.let { gson.toJson(it) }
    }

    @TypeConverter
    fun toCdnImage(cdnImageString: String?): CdnImage? {
        return cdnImageString?.let {
            gson.fromJson(it, CdnImage::class.java)
        }
    }
}
