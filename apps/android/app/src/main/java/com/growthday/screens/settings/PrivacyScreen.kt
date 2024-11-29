package com.growthday.screens.settings

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.growthday.R
import com.growthday.models.PrivacyEditNameViewModel
import com.growthday.models.state.PrivacyProfileState
import com.growthday.navigation.LocalAuthNavController
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.TopBar
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.views.modifiers.ButtonType

@Composable
fun PrivacyScreen(
    viewModel: PrivacyEditNameViewModel = hiltViewModel()
) {
    val navigation = LocalAuthNavController.current
    val context = LocalContext.current
    val state by viewModel.state.collectAsState()
    var displayName = remember { mutableStateOf("") }

    LaunchedEffect((state as? PrivacyProfileState.Data)?.profile?.displayName.orEmpty()) {
        displayName.value = (state as? PrivacyProfileState.Data)?.profile?.displayName.orEmpty()
    }

    Scaffold(
        topBar = {
            TopBar(
                onBackTap = { navigation.popBackStack() },
                titleResId = R.string.privacy,
            )
        }
    ) { innerPadding ->
        Column(
            Modifier
                .fillMaxSize()
                .padding(top = innerPadding.calculateTopPadding())
                .background(MaterialTheme.colorScheme.background)
        ) {
            Column(
                modifier = Modifier
                    .padding(horizontal = 16.dp)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable(onClick = { navigation.navigate("privacy/protect-privacy") })
                        .padding(top = 24.dp, bottom = 24.dp, start = 16.dp, end = 24.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Column {
                            Text(
                                text = "How we protect you",
                                style = typography(textVariant = TextVariant.Body),
                                color = MaterialTheme.colorScheme.onBackground,
                            )
                        }
                    }
                    Icon(
                        painter = painterResource(id = R.drawable.ic_chevron_forward),
                        contentDescription = null,
                        modifier = Modifier.size(20.dp),
                    )
                }

                HorizontalDivider(modifier = Modifier.padding(start = 16.dp))

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable(onClick = {
                            navigation.navigate(
                                "privacy/edit-name/{initialName}".replace(
                                    oldValue = "{initialName}",
                                    newValue = displayName.value
                                )
                            )
                        })
                        .padding(top = 24.dp, bottom = 24.dp, start = 16.dp, end = 24.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text(
                                text = "Choose a new profile name",
                                style = typography(textVariant = TextVariant.Body),
                                color = MaterialTheme.colorScheme.onBackground,
                            )
                        }
                    }
                    Icon(
                        painter = painterResource(id = R.drawable.ic_chevron_forward),
                        contentDescription = null,
                        modifier = Modifier.size(20.dp),
                    )
                }
            }

            HorizontalDivider(modifier = Modifier.padding(start = 16.dp))

            Button(
                modifier = Modifier.buttonDefault(),
                type = ButtonType.Ghost,
                onClick = {
                    val openURL = Intent(Intent.ACTION_VIEW)
                    openURL.data = Uri.parse("https://www.growthday.com/privacy")
                    context.startActivity(openURL)
                },
            ) {
                Text(
                    modifier = Modifier.padding(end = 4.dp),
                    text = stringResource(R.string.privacy_more_info),
                    style = typography(TextVariant.Caption),
                    color = MaterialTheme.colorScheme.onSurface
                )
                Text(
                    text = stringResource(R.string.privacy_link),
                    style = typography(TextVariant.Caption),
                    color = MaterialTheme.colorScheme.primary
                )
            }
        }
    }
}

