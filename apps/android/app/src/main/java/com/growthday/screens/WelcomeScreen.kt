package com.growthday.screens

import EmailButton
import SocialSignInButton
import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.text.ClickableText
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.amplifyframework.auth.AuthProvider
import com.growthday.R
import com.growthday.navigation.LocalUnauthNavController
import com.growthday.navigation.Screen
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.HideStatusBar
import com.growthday.utils.Identifiers
import com.growthday.views.LogoView

@Composable
fun WelcomeScreen() {
    val navController = LocalUnauthNavController.current

    HideStatusBar()

    LaunchedEffect(Unit) {
        AnalyticsService.screen(Identifiers.Screens.Welcome.welcomePage)
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    listOf(Color.Black, Color.Transparent)
                )
            )
    ) {
        Image(
            painter = painterResource(R.drawable.background_step1),
            contentDescription = null,
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize()
        )

        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 24.dp)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .offset(y = -(70).dp),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    LogoView(60.dp)

                    Spacer(modifier = Modifier.height(24.dp))

                    Text(
                        text = stringResource(R.string.welcome_title),
                        style = typography(TextVariant.Heading1).copy(fontSize = 40.sp),
                        textAlign = TextAlign.Center,
                        color = Color.White
                    )

                    Spacer(modifier = Modifier.height(20.dp))

                    Text(
                        text = stringResource(R.string.welcome_message),
                        style = typography(TextVariant.Body),
                        textAlign = TextAlign.Center,
                        color = Color.White
                    )

                    Spacer(modifier = Modifier.height(42.dp))

                    SocialSignInButton(
                        authProvider = AuthProvider.google(),
                        iconId = R.drawable.ic_sso_google,
                        buttonTextId = R.string.continue_with_google,
                        elementId = Identifiers.Screens.SignUp.googleSsoButton
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    SocialSignInButton(
                        authProvider = AuthProvider.facebook(),
                        iconId = R.drawable.ic_sso_facebook,
                        buttonTextId = R.string.continue_with_facebook,
                        elementId = Identifiers.Screens.SignUp.facebookSsoButton,
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    EmailButton {
                        AnalyticsService.track(
                            Click(
                                name = "Sign Up",
                                type = ElementType.BUTTON,
                                elementId = Identifiers.Screens.Welcome.signUpButton,
                                parentId = Identifiers.Screens.Welcome.welcomePage
                            )
                        )
                        navController.navigate(Screen.SignUp.route)
                    }

                    Spacer(modifier = Modifier.height(20.dp))

                    Row {
                        Text(
                            text = stringResource(R.string.account_have_account),
                            style = typography(TextVariant.Body),
                            color = Color.White
                        )

                        Spacer(modifier = Modifier.width(8.dp))

                        Text(
                            text = stringResource(R.string.sign_in_title),
                            style = typography(TextVariant.Body).copy(
                                textDecoration = TextDecoration.Underline
                            ),
                            color = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.clickable {
                                AnalyticsService.track(
                                    Click(
                                        name = "Sign In",
                                        type = ElementType.BUTTON,
                                        elementId = Identifiers.Screens.Welcome.signInButton,
                                        parentId = Identifiers.Screens.Welcome.welcomePage
                                    )
                                )
                                navController.navigate(Screen.SignIn.route)
                            }
                        )
                    }
                }
            }

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .align(Alignment.BottomCenter),
            ) {
                TermsAndConditionsText()
            }
        }
    }
}

@Composable
private fun TermsAndConditionsText() {
    val context = LocalContext.current

    val annotatedString = buildAnnotatedString {
        append(stringResource(R.string.terms_message))

        pushStringAnnotation(tag = TERMS_TAG, annotation = TERMS_URL)
        withStyle(style = SpanStyle(color = MaterialTheme.colorScheme.primary)) {
            append(stringResource(R.string.terms_of_use))
        }
        pop()

        append(
            buildString {
                append(" ")
                append(stringResource(R.string.and))
                append(" ")
            }
        )

        pushStringAnnotation(tag = PRIVACY_TAG, annotation = PRIVACY_URL)
        withStyle(style = SpanStyle(color = MaterialTheme.colorScheme.primary)) {
            append(stringResource(R.string.privacy_policy))
        }
        pop()

        append(".")
    }

    ClickableText(
        text = annotatedString,
        style = typography(TextVariant.BodySmall).copy(
            color = Color.White,
            textAlign = TextAlign.Center
        ),
        modifier = Modifier.padding(bottom = 40.dp),
        onClick = { offset ->
            annotatedString.getStringAnnotations(tag = TERMS_TAG, start = offset, end = offset)
                .firstOrNull()?.let { annotation ->
                    val intent = Intent(Intent.ACTION_VIEW, Uri.parse(annotation.item))
                    context.startActivity(intent)
                }
            annotatedString.getStringAnnotations(tag = PRIVACY_TAG, start = offset, end = offset)
                .firstOrNull()?.let { annotation ->
                    val intent = Intent(Intent.ACTION_VIEW, Uri.parse(annotation.item))
                    context.startActivity(intent)
                }
        }
    )
}

const val TERMS_TAG = "terms"
const val PRIVACY_TAG = "privacy"
const val TERMS_URL = "https://www.growthday.com/terms"
const val PRIVACY_URL = "https://www.growthday.com/privacy"

@Preview(showBackground = true)
@Composable
fun WelcomeScreenPreview() {
    WelcomeScreen()
}
