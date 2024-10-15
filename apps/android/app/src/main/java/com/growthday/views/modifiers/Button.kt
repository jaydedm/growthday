package com.growthday.views.modifiers

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonColors
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.unit.dp
import com.growthday.services.Entitlement
import com.growthday.services.OfferPlacement
import com.growthday.services.RevenueCatService
import com.revenuecat.purchases.Offering
import com.revenuecat.purchases.ui.revenuecatui.PaywallDialog
import com.revenuecat.purchases.ui.revenuecatui.PaywallDialogOptions

enum class ButtonType {
    Ghost,
    Primary,
    Secondary
}

@Composable
fun Button(
    modifier: Modifier,
    enabled: Boolean = true,
    type: ButtonType,
    onClick: () -> Unit,
    locked: Boolean = false,
    placement: OfferPlacement = OfferPlacement.NONE,
    entitlements: List<Entitlement> = Entitlement.baseSubscription,
    colors: ButtonColors? = null,
    shape: Shape = ButtonDefaults.shape,
    content: @Composable () -> Unit
) {
    var clickHandler by remember { mutableStateOf(onClick) }
    var isShowingPaywall by remember { mutableStateOf(false) }
    var offering by remember { mutableStateOf<Offering?>(null) }

    val style = when (type) {
        ButtonType.Ghost -> ButtonStyles.ghost()
        ButtonType.Secondary -> ButtonStyles.secondary()
        else -> ButtonStyles.primary()
    }

    LaunchedEffect(entitlements) {
        if (locked) {
            val hasEntitlement = RevenueCatService.hasValidEntitlement(entitlements)
            offering = RevenueCatService.currentOffering(placement)
            clickHandler = if (hasEntitlement) onClick else {
                { isShowingPaywall = true }
            }
        }
    }

    if (isShowingPaywall) {
        PaywallDialog(
            PaywallDialogOptions.Builder()
                .setShouldDisplayBlock {
                    isShowingPaywall
                }
                .setOffering(offering)
                .setDismissRequest { isShowingPaywall = false }
                .build()
        )
    }

    if (type == ButtonType.Ghost) {
        TextButton(
            onClick = clickHandler,
            modifier = modifier,
            enabled = enabled,
            shape = shape,
            colors = if (colors != null) colors else style.colors,
            border = style.border,
        ) {
            content()
        }
    } else {
        Button(
            onClick = clickHandler,
            modifier = modifier,
            enabled = enabled,
            shape = shape,
            colors = if (colors != null) colors else style.colors,
            border = style.border
        ) {
            content()
        }
    }
}

private object ButtonStyles {

    data class ButtonStyle(
        val colors: ButtonColors,
        val border: BorderStroke? = null,
    )

    @Composable
    fun ghost(): ButtonStyle {
        return ButtonStyle(
            colors = ButtonDefaults.buttonColors(
                containerColor = Color.Transparent,
                contentColor = MaterialTheme.colorScheme.primary,
                disabledContainerColor = Color.Transparent
            ),
        )
    }

    @Composable
    fun secondary(): ButtonStyle {
        return ButtonStyle(
            colors = ButtonDefaults.buttonColors(
                containerColor = MaterialTheme.colorScheme.background,
                contentColor = MaterialTheme.colorScheme.onBackground
            ),
            border = BorderStroke(1.dp, Color.LightGray),
        )
    }

    @Composable
    fun primary(): ButtonStyle {
        return ButtonStyle(
            colors = ButtonDefaults.buttonColors(
                containerColor = MaterialTheme.colorScheme.primary,
                contentColor = MaterialTheme.colorScheme.onPrimary
            ),
        )
    }
}

object ButtonModifiers {
    fun Modifier.buttonDefault(): Modifier = this.then(
        Modifier
            .padding(horizontal = 16.dp, vertical = 4.dp)
            .height(45.dp)
    )
}
