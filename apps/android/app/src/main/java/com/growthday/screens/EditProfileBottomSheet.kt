package com.growthday.screens

import android.util.Patterns
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.input.TextFieldValue
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.constraintlayout.compose.ConstraintLayout
import com.growthday.R
import com.growthday.models.INSTAGRAM_BASE_URL
import com.growthday.models.LINKEDIN_BASE_URL
import com.growthday.models.state.EditSocialMediaBottomSheetType
import com.growthday.models.state.EditSocialMediaBottomSheetType.INSTAGRAM
import com.growthday.models.state.EditSocialMediaBottomSheetType.LINKEDIN
import com.growthday.models.state.EditSocialMediaBottomSheetType.NAME
import com.growthday.models.state.EditSocialMediaBottomSheetType.WEBSITE
import com.growthday.styles.DeepBlue
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.isValidFullName

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun EditProfileBottomSheet(
    type: EditSocialMediaBottomSheetType,
    initialValue: String = "",
    navigateUp: () -> Unit,
    onSave: (String, EditSocialMediaBottomSheetType) -> Unit,
) {
    ModalBottomSheet(
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
        onDismissRequest = { navigateUp() },
        shape = RoundedCornerShape(topStart = 16.dp, topEnd = 16.dp),
        scrimColor = Color.Black.copy(alpha = 0.5f),
        containerColor = MaterialTheme.colorScheme.background,
        dragHandle = {}
    ) {
        EditProfileContent(
            type = type,
            initialValue = initialValue,
            navigateUp = navigateUp,
            onSave = onSave
        )
    }
}

@Composable
private fun EditProfileContent(
    type: EditSocialMediaBottomSheetType,
    initialValue: String,
    navigateUp: () -> Unit,
    onSave: (String, EditSocialMediaBottomSheetType) -> Unit,
) {
    val text = when (type) {
        INSTAGRAM -> initialValue
            .replace("https://", "")
            .replace(INSTAGRAM_BASE_URL, "")
            .replace("@", "")

        LINKEDIN -> initialValue
            .replace("https://", "")
            .replace(LINKEDIN_BASE_URL, "")

        else -> initialValue.replace("https://", "")
    }

    val textState = remember {
        mutableStateOf(TextFieldValue(text = text))
    }
    val isSaveEnabled = remember { mutableStateOf(false) }
    val invalidLink = stringResource(R.string.invalid_link)
    val invalidUsername = stringResource(R.string.invalid_full_name)
    val errorMessage = remember { mutableStateOf<String?>(null) }

    // URL validation logic
    fun isValidUrl(url: String): Boolean {
        return url != initialValue && (url.isEmpty() || Patterns.WEB_URL.matcher(url).matches())
    }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .fillMaxHeight(0.95f)
            .padding(horizontal = 16.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Box(
            modifier = Modifier
                .padding(top = 6.dp)
                .width(40.dp)
                .height(4.dp)
                .background(
                    color = MaterialTheme.colorScheme.surfaceContainerLow,
                    shape = RoundedCornerShape(2.dp)
                )
        )

        Spacer(modifier = Modifier.height(4.dp))

        ConstraintLayout(modifier = Modifier.fillMaxWidth()) {
            val (backIcon, title, saveButton) = createRefs()

            Icon(
                painter = painterResource(id = R.drawable.ic_chevron_back),
                contentDescription = "back icon",
                modifier = Modifier
                    .size(14.dp)
                    .clickable {
                        navigateUp()
                    }
                    .constrainAs(backIcon) {
                        start.linkTo(parent.start)
                        centerVerticallyTo(parent)
                    },
            )

            Text(
                text = if (type == NAME) {
                    stringResource(R.string.edit_name_title)
                } else {
                    type.title
                },
                style = typography(textVariant = TextVariant.Heading5),
                modifier = Modifier.constrainAs(title) {
                    centerTo(parent)
                }
            )

            TextButton(
                onClick = {
                    onSave(textState.value.text, type)
                },
                enabled = isSaveEnabled.value,
                modifier = Modifier.constrainAs(saveButton) {
                    end.linkTo(parent.end)
                    centerVerticallyTo(parent)
                }
            ) {
                Text(
                    text = stringResource(id = R.string.save),
                    style = typography(textVariant = TextVariant.Heading5),
                    color = if (isSaveEnabled.value) DeepBlue else MaterialTheme.colorScheme.tertiary
                )
            }
        }

        Spacer(modifier = Modifier.height(4.dp))

        HorizontalDivider(
            thickness = 0.5.dp,
            color = MaterialTheme.colorScheme.surface,
        )

        Spacer(modifier = Modifier.height(20.dp))

        if (type == NAME) {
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
        }

        OutlinedTextField(
            value = textState.value,
            onValueChange = {
                textState.value = it
                errorMessage.value = null

                if (it.text == text) return@OutlinedTextField

                val (isValid, error) = when (type) {
                    WEBSITE -> isValidUrl(it.text) to invalidLink
                    NAME -> (isValidFullName(it.text)) to invalidUsername
                    else -> true to null
                }

                isSaveEnabled.value = isValid
                errorMessage.value = if (isValid) null else error
            },
            prefix = {
                val prefix = when (type) {
                    LINKEDIN -> LINKEDIN_BASE_URL
                    WEBSITE -> "https://"
                    INSTAGRAM -> "@"
                    else -> null
                }
                prefix?.let {
                    Text(
                        text = it,
                        color = MaterialTheme.colorScheme.tertiary,
                        fontSize = 16.sp
                    )
                }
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

        errorMessage.value?.let {
            Text(
                text = it,
                color = MaterialTheme.colorScheme.error,
                style = MaterialTheme.typography.bodySmall,
                modifier = Modifier
                    .padding(top = 8.dp)
                    .fillMaxWidth()
            )
        }

        if (type == NAME) {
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
