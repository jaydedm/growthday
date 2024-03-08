package com.growthday.growthday.styles

import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.googlefonts.Font
import androidx.compose.ui.text.googlefonts.GoogleFont
import androidx.compose.ui.unit.sp
import com.growthday.growthday.R

val provider = GoogleFont.Provider(
    providerAuthority = "com.google.android.gms.fonts",
    providerPackage = "com.google.android.gms",
    certificates = R.array.com_google_android_gms_fonts_certs
)

val fontName = GoogleFont("Inter") // NON-NLS

val fontFamily = FontFamily(
    Font(
        googleFont = fontName,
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
        fontFamily = fontFamily
    ),
    TextVariant.BodySmall to TextStyle(
        fontSize = 14.sp,
        fontWeight = FontWeight.Normal,
        lineHeight = 18.sp,
        fontFamily = fontFamily
    ),
    TextVariant.Button to TextStyle(
        fontSize = 16.sp,
        fontWeight = FontWeight.Medium,
        lineHeight = 20.sp,
        fontFamily = fontFamily
    ),
    TextVariant.ButtonSmall to TextStyle(
        fontSize = 14.sp,
        fontWeight = FontWeight.Medium,
        lineHeight = 18.sp,
        fontFamily = fontFamily
    ),
    TextVariant.Caption to TextStyle(
        fontSize = 12.sp,
        fontWeight = FontWeight.Normal,
        lineHeight = 16.sp,
        fontFamily = fontFamily
    ),
    TextVariant.CaptionSemiBold to TextStyle(
        fontSize = 12.sp,
        fontWeight = FontWeight.SemiBold,
        lineHeight = 16.sp,
        fontFamily = fontFamily
    ),
    TextVariant.OverLine to TextStyle(
        fontSize = 10.sp,
        fontWeight = FontWeight.Medium,
        lineHeight = 12.sp,
        fontFamily = fontFamily
    ),
    TextVariant.SubHeading1 to TextStyle(
        fontSize = 16.sp,
        fontWeight = FontWeight.SemiBold,
        lineHeight = 30.sp,
        fontFamily = fontFamily
    ),
    TextVariant.SubHeading2 to TextStyle(
        fontSize = 14.sp,
        fontWeight = FontWeight.SemiBold,
        lineHeight = 25.sp,
        fontFamily = fontFamily
    ),
    TextVariant.Heading1 to TextStyle(
        fontSize = 32.sp,
        fontWeight = FontWeight.ExtraBold,
        lineHeight = 40.sp,
        fontFamily = fontFamily
    ),
    TextVariant.Heading2 to TextStyle(
        fontSize = 24.sp,
        fontWeight = FontWeight.Bold,
        lineHeight = 32.sp,
        fontFamily = fontFamily
    ),
    TextVariant.Heading3 to TextStyle(
        fontSize = 20.sp,
        fontWeight = FontWeight.Bold,
        lineHeight = 26.sp,
        fontFamily = fontFamily
    ),
    TextVariant.Heading4 to TextStyle(
        fontSize = 18.sp,
        fontWeight = FontWeight.Bold,
        lineHeight = 26.sp,
        fontFamily = fontFamily
    ),
    TextVariant.Heading5 to TextStyle(
        fontSize = 16.sp,
        fontWeight = FontWeight.ExtraBold,
        lineHeight = 24.sp,
        fontFamily = fontFamily
    ),
    TextVariant.Heading6 to TextStyle(
        fontSize = 14.sp,
        fontWeight = FontWeight.ExtraBold,
        lineHeight = 20.sp,
        fontFamily = fontFamily
    ),
)

