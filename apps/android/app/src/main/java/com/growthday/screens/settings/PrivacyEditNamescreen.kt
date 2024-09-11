package com.growthday.screens.settings

import LocalYouScreenNavController
import ToolBar
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.input.TextFieldValue
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.growthday.R
import com.growthday.models.PrivacyEditNameViewModel
import com.growthday.models.state.EditSocialMediaBottomSheetType
import com.growthday.models.state.PrivacyProfileState
import com.growthday.styles.DeepBlue
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun PrivacyEditNameScreen(
    viewModel: PrivacyEditNameViewModel = hiltViewModel()
) {
    val navigation = LocalYouScreenNavController.current
    val profileState by viewModel.state.collectAsState()
    val isUpdateComplete by viewModel.isUpdateComplete.collectAsState()
    val initialNameValue = navigation.currentBackStackEntry?.arguments?.getString("initialName").orEmpty()
    var textState by remember { mutableStateOf(initialNameValue) }
    val isSaveEnabled by remember(textState) {
        derivedStateOf { textState.isNotEmpty() && textState != initialNameValue }
    }

    LaunchedEffect(isUpdateComplete) {
        if (isUpdateComplete) {
            navigation.popBackStack("you_screen", false)
        }
    }

    Scaffold(
        topBar = {
            ToolBar(
                isVisible = true,
                title = stringResource(R.string.edit_name_title),
                onBackClick = { navigation.popBackStack() },
                actions = {
                    TextButton(
                        onClick = { viewModel.save(textState) },
                        enabled = isSaveEnabled
                    ) {
                        Text(
                            text = stringResource(id = R.string.save),
                            style = typography(textVariant = TextVariant.Heading5),
                        )
                    }
                }
            )
        }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(top = innerPadding.calculateTopPadding())
                .padding(horizontal = 16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = buildAnnotatedString {
                    append(stringResource(R.string.profile_title))
                    withStyle(style = SpanStyle(color = Color.Red)) {
                        append(" *")
                    }
                },
                style = typography(textVariant = TextVariant.CaptionSemiBold),
                modifier = Modifier
                    .padding(bottom = 4.dp)
                    .align(Alignment.Start)
            )

            OutlinedTextField(
                value = textState,
                onValueChange = { textState = it },
                placeholder = {
                    Text(
                        text = EditSocialMediaBottomSheetType.NAME.hint,
                        color = MaterialTheme.colorScheme.tertiary,
                        fontSize = 16.sp
                    )
                },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(56.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(MaterialTheme.colorScheme.surfaceVariant),
                shape = RoundedCornerShape(8.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = MaterialTheme.colorScheme.surfaceVariant,
                    unfocusedBorderColor = MaterialTheme.colorScheme.surfaceVariant,
                )
            )

            Spacer(modifier = Modifier.height(4.dp))

            Text(
                text = stringResource(R.string.profile_name_message),
                style = typography(textVariant = TextVariant.Caption),
                color = MaterialTheme.colorScheme.tertiary,
                modifier = Modifier
                    .padding(top = 4.dp)
                    .align(Alignment.Start)
            )
        }
    }
}
