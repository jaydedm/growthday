package com.growthday.screens.settings

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.text.ClickableText
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.growthday.R
import com.growthday.navigation.LocalAuthNavController
import com.growthday.screens.PRIVACY_TAG
import com.growthday.screens.PRIVACY_URL
import com.growthday.screens.TERMS_TAG
import com.growthday.screens.TERMS_URL
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.getHighLightColor
import com.growthday.views.TopBar

private const val EMAIL_TAG = "EMAIL"
private const val EMAIL = "mailto:support@growthday.com"

@Composable
fun PrivacyProtectScreen() {
    val navController = LocalAuthNavController.current
    val context = LocalContext.current

    Scaffold(
        topBar = {
            TopBar(
                onBackTap = { navController.popBackStack() },
                titleResId = R.string.privacy_how_we_protect,
            )
        }
    ) { innerPadding ->
        Column(
            Modifier
                .fillMaxSize()
                .padding(top = innerPadding.calculateTopPadding())
                .padding(horizontal = 26.dp)
                .background(MaterialTheme.colorScheme.background)
        ) {
            val fontStyle = typography(TextVariant.Body).copy(
                color = MaterialTheme.colorScheme.onSurface,
                fontWeight = FontWeight.Medium,
                fontSize = 16.sp,
                lineHeight = 24.sp
            )

            val annotatedText = buildAnnotatedString {
                append(stringResource(R.string.privacy_protect_message))
                append(" ")
                pushStringAnnotation(tag = EMAIL_TAG, annotation = EMAIL)
                withStyle(
                    style = SpanStyle(
                        color = getHighLightColor(),
                        textDecoration = TextDecoration.Underline
                    )
                ) {
                    append("support@growthday.com")
                }
                pop()
                append(".")
            }

            ClickableText(
                text = annotatedText,
                style = fontStyle,
                onClick = { offset ->
                    annotatedText.getStringAnnotations(
                        tag = EMAIL_TAG,
                        start = offset,
                        end = offset
                    ).firstOrNull()?.let { annotation ->
                        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(annotation.item))
                        context.startActivity(intent)
                    }
                }
            )

            Spacer(modifier = Modifier.height(24.dp))

            val termsAndPrivacyText = buildAnnotatedString {
                append(stringResource(R.string.learn_more_about))
                append(" ")
                pushStringAnnotation(tag = PRIVACY_TAG, annotation = PRIVACY_URL)
                withStyle(
                    style = SpanStyle(
                        color = getHighLightColor(),
                        textDecoration = TextDecoration.Underline
                    )
                ) {
                    append(stringResource(R.string.privacy_policy))
                }
                pop()
                append(" ")
                append(stringResource(R.string.and))
                append(" ")
                pushStringAnnotation(tag = TERMS_TAG, annotation = TERMS_URL)
                withStyle(
                    style = SpanStyle(
                        color = getHighLightColor(),
                        textDecoration = TextDecoration.Underline
                    )
                ) {
                    append(stringResource(R.string.terms_of_use))
                }
                pop()
                append(".")
            }

            ClickableText(
                text = termsAndPrivacyText,
                style = fontStyle,
                onClick = { offset ->
                    termsAndPrivacyText.getStringAnnotations(
                        tag = PRIVACY_TAG,
                        start = offset,
                        end = offset
                    ).firstOrNull()?.let { annotation ->
                        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(annotation.item))
                        context.startActivity(intent)
                    }
                    termsAndPrivacyText.getStringAnnotations(
                        tag = TERMS_TAG,
                        start = offset,
                        end = offset
                    ).firstOrNull()?.let { annotation ->
                        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(annotation.item))
                        context.startActivity(intent)
                    }
                }
            )
        }
    }
}
