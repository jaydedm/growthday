package com.growthday.views

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.material3.windowsizeclass.ExperimentalMaterial3WindowSizeClassApi
import androidx.compose.material3.windowsizeclass.WindowHeightSizeClass
import androidx.compose.material3.windowsizeclass.calculateWindowSizeClass
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.hilt.navigation.compose.hiltViewModel
import com.growthday.R
import com.growthday.getActivity
import com.growthday.models.PaywallProviderViewModel
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.views.modifiers.ButtonType
import com.revenuecat.purchases.ui.revenuecatui.Paywall

@OptIn(ExperimentalMaterial3WindowSizeClassApi::class, ExperimentalMaterial3Api::class)
@Composable
fun PaywallProvider(content: @Composable () -> Unit) {
    val paywallProviderViewModel: PaywallProviderViewModel = hiltViewModel()
    val paywallOptions by paywallProviderViewModel.paywallOptions.collectAsState(null)
    val showUltraPaywall by paywallProviderViewModel.showUltraPaywall.collectAsState(false)
    val context = LocalContext.current

    val isExpandedDevice = context.getActivity()?.let {
        val heightClass = calculateWindowSizeClass(it).heightSizeClass
        heightClass == WindowHeightSizeClass.Expanded
    } ?: run {
        false
    }

    Scaffold(
        modifier = Modifier.fillMaxSize()
    ) { padding ->
        CompositionLocalProvider(LocalPaywallProviderModel provides paywallProviderViewModel) {
            content()
        }
        UltraPaywall(
            paywallProviderViewModel,
            padding
        )

        paywallOptions?.let {
            Dialog(
                onDismissRequest = it.dismissRequest,
                properties = DialogProperties(usePlatformDefaultWidth = false)
            ) {
                Box(
                    modifier = Modifier
                        .imePadding()
                        .systemBarsPadding()
                        .then(
                            if
                                (isExpandedDevice) Modifier.padding(bottom = padding.calculateBottomPadding() + 50.dp)
                            else
                                Modifier.padding(bottom = padding.calculateBottomPadding())
                        )
                ) {
                    Paywall(
                        options = it
                    )
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun UltraPaywall(
    paywallProvider: PaywallProviderViewModel,
    paddingValues: PaddingValues
) {
    val context = LocalContext.current
    val showUltraPaywall by paywallProvider.showUltraPaywall.collectAsState(false)
    if (showUltraPaywall) {
        ModalBottomSheet(
            sheetState = rememberModalBottomSheetState(),
            onDismissRequest = paywallProvider::hideUltraPaywall
        ) {
            Column(
                verticalArrangement = Arrangement.spacedBy(30.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .navigationBarsPadding()
                    .padding(bottom = paddingValues.calculateBottomPadding())
            ) {
                Image(
                    painter = painterResource(id = R.drawable.ultra),
                    contentDescription = null,
                    contentScale = ContentScale.FillWidth,
                )
                Text(
                    text = stringResource(R.string.ultra_paywall_details),
                    modifier = Modifier.widthIn(min = 100.dp, max = 350.dp),
                    style = typography(TextVariant.Body),
                    textAlign = TextAlign.Center
                )
                Image(
                    painter = painterResource(id = R.drawable.ultra_img),
                    contentDescription = null,
                    contentScale = ContentScale.FillWidth,
                    modifier = Modifier
                )
                Button(
                    type = ButtonType.Primary,
                    onClick = {
                        AnalyticsService.track(
                            Click(
                                elementId = "ultra-learn-more-cta",
                                type = ElementType.BUTTON,
                                name = "Learn More"
                            )
                        )
                        val intent =
                            Intent(
                                Intent.ACTION_VIEW,
                                Uri.parse("https://www.growthday.com/ultra")
                            )
                        context.startActivity(intent)
                        paywallProvider.hideUltraPaywall()
                    },
                    modifier = Modifier
                        .buttonDefault()
                        .fillMaxWidth()
                ) {
                    Text(text = stringResource(R.string.learn_more))
                }
            }
        }
    }
}

val LocalPaywallProviderModel = compositionLocalOf<PaywallProviderViewModel> {
    error("No PaywallProviderModel provided")
}
