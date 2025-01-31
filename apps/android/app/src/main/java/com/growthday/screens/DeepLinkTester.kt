package com.growthday.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.growthday.R
import com.growthday.models.AuthenticatedViewModel
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.ROOT_URI
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.TopBar
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.views.modifiers.ButtonType
import com.growthday.views.modifiers.TextField
import com.growthday.views.modifiers.TextFieldType

@Composable
fun DeepLinkTester() {
    val navController = LocalAuthNavController.current
    val AuthenticatedViewModel: AuthenticatedViewModel = hiltViewModel()
    var path by remember { mutableStateOf("") }
    Scaffold(
        topBar = {
            TopBar(
                titleResId = R.string.deep_link_tester,
                onBackTap = { navController.popBackStack() }
            )
        }
    ) { padding ->
        Column(
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(horizontal = 16.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = ROOT_URI,
                    style = typography(TextVariant.Body)
                )
                Spacer(Modifier.padding(horizontal = 4.dp))
                TextField(
                    modifier = Modifier,
                    type = TextFieldType.Default,
                    value = path,
                    onValueChange = { path = it }
                ) {
                    Text("Enter deeplink path")
                }
            }
            Button(
                type = ButtonType.Primary,
                onClick = { AuthenticatedViewModel.testDeepLink(ROOT_URI + path) },
                modifier = Modifier.buttonDefault()
            ) {
                Text(
                    text = "Test deeplink",
                    style = typography(TextVariant.Button)
                )
            }
        }
    }
}
