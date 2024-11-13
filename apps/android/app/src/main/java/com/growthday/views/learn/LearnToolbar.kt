package com.growthday.views.learn

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.navigation.NavHostController
import com.growthday.R
import com.growthday.navigation.Screen
import com.growthday.navigation.handleNavigation
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.CastButton

@Composable
fun LearnToolbar(authNavController: NavHostController) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .fillMaxWidth()
            .background(MaterialTheme.colorScheme.onPrimary)
            .padding(horizontal = 16.dp, vertical = 8.dp)
    ) {
        Text(
            text = stringResource(R.string.learn_label),
            style = typography(TextVariant.Heading3)
        )

        Spacer(modifier = Modifier.weight(1f))

        IconButton(
            onClick = {
                authNavController.handleNavigation(Screen.BrendonAIWebView.route)
            }
        ) {
            Image(
                painter = painterResource(R.drawable.brendon_ai),
                contentDescription = "BrendonAI",
                modifier = Modifier.size(26.dp)
            )
        }

        CastButton()
    }
}
