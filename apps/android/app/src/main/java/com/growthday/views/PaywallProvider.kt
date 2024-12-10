package com.growthday.views

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.material3.Scaffold
import androidx.compose.material3.windowsizeclass.ExperimentalMaterial3WindowSizeClassApi
import androidx.compose.material3.windowsizeclass.WindowHeightSizeClass
import androidx.compose.material3.windowsizeclass.calculateWindowSizeClass
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.hilt.navigation.compose.hiltViewModel
import com.growthday.getActivity
import com.growthday.models.PaywallProviderViewModel
import com.revenuecat.purchases.ui.revenuecatui.Paywall

@OptIn(ExperimentalMaterial3WindowSizeClassApi::class)
@Composable
fun PaywallProvider(content: @Composable () -> Unit) {
    val paywallProviderViewModel: PaywallProviderViewModel = hiltViewModel()
    val paywallOptions by paywallProviderViewModel.paywallOptions.collectAsState(null)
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

val LocalPaywallProviderModel = compositionLocalOf<PaywallProviderViewModel> {
    error("No PaywallProviderModel provided")
}
