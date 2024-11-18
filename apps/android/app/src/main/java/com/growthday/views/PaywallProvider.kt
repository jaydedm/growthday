package com.growthday.views

import android.annotation.SuppressLint
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.hilt.navigation.compose.hiltViewModel
import com.growthday.models.PaywallProviderViewModel
import com.revenuecat.purchases.ui.revenuecatui.PaywallDialog

@SuppressLint("UnusedMaterial3ScaffoldPaddingParameter")
@Composable
fun PaywallProvider(content: @Composable () -> Unit) {
    val paywallProviderViewModel: PaywallProviderViewModel = hiltViewModel()
    val dialogOptions by paywallProviderViewModel.dialogOptions.collectAsState(null)
    Scaffold(
        modifier = Modifier.fillMaxSize()
    ) {
        CompositionLocalProvider(LocalPaywallProviderModel provides paywallProviderViewModel) {
            content()
        }
        dialogOptions?.let {
            PaywallDialog(
                paywallDialogOptions = it,
            )
        }
    }
}

val LocalPaywallProviderModel = compositionLocalOf<PaywallProviderViewModel> {
    error("No PaywallProviderModel provided")
}
