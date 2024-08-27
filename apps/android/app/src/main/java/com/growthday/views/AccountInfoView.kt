package com.growthday.views

import LocalYouScreenNavController
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Divider
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.navigation.compose.rememberNavController
import com.growthday.LocalAuthSession
import com.growthday.R
import com.growthday.navigation.LocalAuthNavController
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun AccountInfoView() {
    val navigation = LocalYouScreenNavController.current
    val authSession = LocalAuthSession.current
    Column(modifier = Modifier.padding(start = 16.dp)) {
        AccountInfoItem(
            label = stringResource(R.string.settings_email_label),
            content = authSession.email.value ?: "",
            onClick = {
                navigation.navigate("account_info/email")
            }
        )

        HorizontalDivider()

        AccountInfoItem(
            label = stringResource(R.string.settings_billing_label),
            content = "Not implemented yet",
            onClick = {}
        )

        HorizontalDivider()

        AccountInfoItem(
            label = stringResource(R.string.settings_timezone_label),
            content = "Not implemented yet",
            onClick = {}
        )

        HorizontalDivider()

        AccountInfoItem(
            label = stringResource(R.string.settings_postal_code_label),
            content = "Not implemented yet",
            onClick = {}
        )

        HorizontalDivider()

        AccountInfoItem(
            label = stringResource(R.string.settings_password_label),
            content = stringResource(R.string.settings_password_content),
            onClick = {
                navigation.navigate("account_info/change_password")
            }
        )
    }
}

@Composable
fun AccountInfoItem(label: String, content: String, onClick: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(vertical = 24.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = label,
                    style = typography(textVariant = TextVariant.Caption),
                    modifier = Modifier.padding(bottom = 2.dp)
                )

                Text(
                    text =  content,
                    style = typography(textVariant = TextVariant.Body),
                    color = MaterialTheme.colorScheme.onBackground,
                )
            }
        }
    }
}
