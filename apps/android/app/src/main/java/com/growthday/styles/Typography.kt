package com.growthday.styles

import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.googlefonts.Font
import androidx.compose.ui.text.googlefonts.GoogleFont
import androidx.compose.ui.unit.sp
import com.growthday.R

val provider = GoogleFont.Provider(
    providerAuthority = "com.google.android.gms.fonts",
    providerPackage = "com.google.android.gms",
    certificates = R.array.com_google_android_gms_fonts_certs
)

val interFont = FontFamily(
    Font(
        googleFont = GoogleFont("Inter"),
        fontProvider = provider
    )
)

val merriweatherFont = FontFamily(
    Font(
        googleFont = GoogleFont("Merriweather"),
        fontProvider = provider
    )
)

enum class TextVariant {
    Body,
    BodySmall,
    Button,
    ButtonSmall,
    Caption,
    CaptionSemiBold,
    OverLine,
    SubHeading1,
    SubHeading2,
    Heading1,
    Heading2,
    Heading3,
    Heading4,
    Heading5,
    Heading6,
}

val textVariantStyles = mapOf(
    TextVariant.Body to TextStyle(
        fontSize = 16.sp,
        fontWeight = FontWeight.Normal,
        lineHeight = 20.sp,
        fontFamily = interFont
    ),
    TextVariant.BodySmall to TextStyle(
        fontSize = 14.sp,
        fontWeight = FontWeight.Normal,
        lineHeight = 18.sp,
        fontFamily = interFont
    ),
    TextVariant.Button to TextStyle(
        fontSize = 16.sp,
        fontWeight = FontWeight.Medium,
        lineHeight = 20.sp,
        fontFamily = interFont
    ),
    TextVariant.ButtonSmall to TextStyle(
        fontSize = 14.sp,
        fontWeight = FontWeight.Medium,
        lineHeight = 18.sp,
        fontFamily = interFont
    ),
    TextVariant.Caption to TextStyle(
        fontSize = 12.sp,
        fontWeight = FontWeight.Normal,
        lineHeight = 16.sp,
        fontFamily = interFont
    ),
    TextVariant.CaptionSemiBold to TextStyle(
        fontSize = 12.sp,
        fontWeight = FontWeight.SemiBold,
        lineHeight = 16.sp,
        fontFamily = interFont
    ),
    TextVariant.OverLine to TextStyle(
        fontSize = 10.sp,
        fontWeight = FontWeight.Medium,
        lineHeight = 12.sp,
        fontFamily = interFont
    ),
    TextVariant.SubHeading1 to TextStyle(
        fontSize = 16.sp,
        fontWeight = FontWeight.SemiBold,
        lineHeight = 30.sp,
        fontFamily = interFont
    ),
    TextVariant.SubHeading2 to TextStyle(
        fontSize = 14.sp,
        fontWeight = FontWeight.SemiBold,
        lineHeight = 25.sp,
        fontFamily = interFont
    ),
    TextVariant.Heading1 to TextStyle(
        fontSize = 32.sp,
        fontWeight = FontWeight.ExtraBold,
        lineHeight = 40.sp,
        fontFamily = interFont
    ),
    TextVariant.Heading2 to TextStyle(
        fontSize = 24.sp,
        fontWeight = FontWeight.Bold,
        lineHeight = 32.sp,
        fontFamily = interFont
    ),
    TextVariant.Heading3 to TextStyle(
        fontSize = 20.sp,
        fontWeight = FontWeight.Bold,
        lineHeight = 26.sp,
        fontFamily = interFont
    ),
    TextVariant.Heading4 to TextStyle(
        fontSize = 18.sp,
        fontWeight = FontWeight.Bold,
        lineHeight = 26.sp,
        fontFamily = interFont
    ),
    TextVariant.Heading5 to TextStyle(
        fontSize = 16.sp,
        fontWeight = FontWeight.SemiBold,
        lineHeight = 24.sp,
        fontFamily = interFont
    ),
    TextVariant.Heading6 to TextStyle(
        fontSize = 14.sp,
        fontWeight = FontWeight.ExtraBold,
        lineHeight = 20.sp,
        fontFamily = interFont
    ),
)

