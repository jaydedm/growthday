package com.growthday.growthday.screens

import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.FilterQuality
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImagePainter
import coil.compose.SubcomposeAsyncImage
import coil.compose.SubcomposeAsyncImageContent
import com.growthday.growthday.LocalAnalyticsService
import com.growthday.growthday.R
import com.growthday.growthday.navigation.LocalLogoOffset
import com.growthday.growthday.navigation.LocalUnauthNavController
import com.growthday.growthday.navigation.Screen
import com.growthday.growthday.services.AnalyticsEvent
import com.growthday.growthday.services.ClickProperties
import com.growthday.growthday.services.ElementType
import com.growthday.growthday.services.ElementVisibleProperties
import com.growthday.growthday.services.InteractionType
import com.growthday.growthday.services.ScrollProperties
import com.growthday.growthday.styles.TextVariant
import com.growthday.growthday.styles.typography
import com.growthday.growthday.utils.TestTags
import com.growthday.growthday.views.modifiers.Button
import com.growthday.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.growthday.views.modifiers.ButtonType
import kotlinx.coroutines.launch

@Composable
fun WelcomeScreen() {
    val logoVerticalOffset = LocalLogoOffset.current
    LaunchedEffect(Unit) {
        if (logoVerticalOffset.value != 0.dp) {
            logoVerticalOffset.value = 0.dp
        }
    }
    Box(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 10.dp)
            .testTag(TestTags.Screens.WELCOME),
        contentAlignment = Alignment.Center,
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            WelcomeCarousel()
            Spacer(Modifier.padding(20.dp))
            PickPlanButton()
            SignInButton()
        }
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun WelcomeCarousel() {
    val cards = listOf(
        WelcomeCard.Card0,
        WelcomeCard.Card1,
        WelcomeCard.Card2,
        WelcomeCard.Card3
    )
    val analytics = LocalAnalyticsService.current
    val context = LocalContext.current
    val pagerState = rememberPagerState(
        initialPage = cards.first().order,
        pageCount = { cards.size }
    )
    LaunchedEffect(pagerState.settledPage) {
        analytics.track(
            AnalyticsEvent.ElementVisible,
            ElementVisibleProperties(
                id = TestTags.Carousels.WELCOME,
                type = ElementType.CARD,
                index = pagerState.settledPage,
                name = context.getString(cards[pagerState.settledPage].titleResId),
                parentId = TestTags.Screens.WELCOME
            )
        )
    }
    LaunchedEffect(pagerState.targetPage) {
        if (pagerState.targetPage != pagerState.currentPage) {
            analytics.track(
                AnalyticsEvent.Scroll,
                ScrollProperties(
                    id = TestTags.Carousels.WELCOME,
                    type = InteractionType.Swipe
                )
            )
        }
    }
    val beyondBoundsPageCount = 1
    Box(
        Modifier
            .fillMaxWidth()
            .padding(horizontal = 8.dp)
    )
    {
        HorizontalPager(
            modifier = Modifier.fillMaxHeight(0.70f),
            beyondBoundsPageCount = beyondBoundsPageCount,
            state = pagerState
        ) {
            WelcomeCard(cards[it])
        }
        Row(
            Modifier
                .wrapContentHeight()
                .fillMaxWidth()
                .align(Alignment.BottomCenter),
            horizontalArrangement = Arrangement.Center
        ) {
            repeat(pagerState.pageCount) { iteration ->
                val color =
                    if (pagerState.currentPage == iteration) Color.DarkGray else Color.LightGray
                Box(
                    modifier = Modifier
                        .padding(2.dp)
                        .clip(CircleShape)
                        .background(color)
                        .size(8.dp)
                )
            }
        }
    }
}

@Composable
private fun WelcomeCard(card: WelcomeCard) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxSize(),
    ) {
        Row {
            Box(
                Modifier
                    .size(345.dp),
                contentAlignment = Alignment.Center,
            ) {
                SubcomposeAsyncImage(
                    model = stringResource(card.urlResId),
                    contentDescription = stringResource(card.descriptionResId),
                    filterQuality = FilterQuality.High,
                ) {
                    val state = painter.state
                    if (state is AsyncImagePainter.State.Error) {
                        CircularProgressIndicator() // TODO: Find sadcloud image
                    } else {
                        SubcomposeAsyncImageContent(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(12.dp)),
                            contentScale = ContentScale.Fit,
                        )
                    }
                }
            }
        }
        Spacer(Modifier.padding(8.dp))
        Row(Modifier.fillMaxWidth()) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    text = stringResource(card.titleResId),
                    textAlign = TextAlign.Center,
                    style = typography(TextVariant.Heading3),
                )
                Spacer(Modifier.padding(10.dp))
                Text(
                    text = stringResource(card.descriptionResId),
                    textAlign = TextAlign.Center,
                    style = typography(TextVariant.BodySmall),
                )
            }
        }
    }
}

@Composable
private fun PickPlanButton() {
    val navController = LocalUnauthNavController.current
    val logoVerticalOffset = LocalLogoOffset.current
    val analytics = LocalAnalyticsService.current
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    Row(
        Modifier.fillMaxWidth()
    ) {
        Button(
            modifier = Modifier
                .fillMaxWidth()
                .buttonDefault()
                .testTag(TestTags.Buttons.PICK_PLAN),
            type = ButtonType.Primary,
            onClick = {
                scope.launch {
                    logoVerticalOffset.value = (-50.dp)
                    navController.navigate(Screen.SignUp.route)
                    analytics.track(
                        AnalyticsEvent.Click,
                        ClickProperties(
                            id = TestTags.Buttons.PICK_PLAN,
                            type = ElementType.BUTTON,
                            parentId = context.getString(R.string.welcome),
                            name = context.getString(R.string.pick_your_plan),
                        )
                    )
                }
            })
        {
            Text(
                text = stringResource(R.string.pick_your_plan),
                style = typography(TextVariant.ButtonSmall)
            )
        }
    }
}

@Composable
private fun SignInButton() {
    val navController = LocalUnauthNavController.current
    val logoVerticalOffset = LocalLogoOffset.current
    val analytics = LocalAnalyticsService.current
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    Row(
        Modifier.fillMaxWidth()
    ) {
        Button(
            modifier = Modifier
                .buttonDefault()
                .fillMaxWidth()
                .testTag(TestTags.Buttons.SIGN_IN),
            type = ButtonType.Ghost,
            onClick = {
                scope.launch {
                    logoVerticalOffset.value = (-50).dp
                    navController.navigate(Screen.SignIn.route)
                    analytics.track(
                        AnalyticsEvent.Click,
                        ClickProperties(
                            id = TestTags.Buttons.SIGN_IN,
                            type = ElementType.BUTTON,
                            parentId = TestTags.Screens.WELCOME,
                            name = context.getString(R.string.sign_in)
                        )
                    )
                }
            })
        {
            Text(
                text = stringResource(R.string.sign_in),
                style = typography(TextVariant.ButtonSmall)
            )
        }
    }
}

private sealed class WelcomeCard(
    val urlResId: Int,
    val titleResId: Int,
    val descriptionResId: Int,
    val order: Int
) {
    data object Card0 : WelcomeCard(
        urlResId = R.string.welcome_card_0_url,
        titleResId = R.string.welcome_card_0_title,
        descriptionResId = R.string.welcome_card_0_description,
        order = 0
    )

    data object Card1 : WelcomeCard(
        urlResId = R.string.welcome_card_1_url,
        titleResId = R.string.welcome_card_1_title,
        descriptionResId = R.string.welcome_card_1_description,
        order = 1
    )

    data object Card2 : WelcomeCard(
        urlResId = R.string.welcome_card_2_url,
        titleResId = R.string.welcome_card_2_title,
        descriptionResId = R.string.welcome_card_2_description,
        order = 2
    )

    data object Card3 : WelcomeCard(
        urlResId = R.string.welcome_card_3_url,
        titleResId = R.string.welcome_card_3_title,
        descriptionResId = R.string.welcome_card_3_description,
        order = 3
    )
}
