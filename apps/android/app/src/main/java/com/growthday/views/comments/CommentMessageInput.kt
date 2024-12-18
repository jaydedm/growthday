package com.growthday.views.comments

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.Button
import androidx.compose.material.ButtonDefaults
import androidx.compose.material.Icon
import androidx.compose.material.Text
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.Send
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.CdnImage
import com.growthday.R
import com.growthday.enums.Entitlement
import com.growthday.enums.OfferPlacement
import com.growthday.models.ImageInput
import com.growthday.views.CdnImagePicker
import com.growthday.views.LocalPaywallProviderModel
import com.growthday.views.ProfileImageComponent
import kotlinx.coroutines.launch

@Composable
fun CommentMessageInput(
    commentText: String,
    requiredEntitlements: List<Entitlement>,
    profileAvatar: String?,
    showImagePicker: Boolean,
    onCommentTextChanged: (String) -> Unit,
    onImageInputsAdded: (List<ImageInput>) -> Unit,
    onSend: () -> Unit,
) {
    val coroutineScope = rememberCoroutineScope()
    var isFocused by remember { mutableStateOf(false) }
    var isImageProcessing by remember { mutableStateOf(false) }
    var imageInputs by remember { mutableStateOf(listOf<ImageInput>()) }
    val paywallProvider = LocalPaywallProviderModel.current

    onImageInputsAdded(imageInputs)

    Column {
        if (imageInputs.isNotEmpty()) {
            Row(modifier = Modifier.padding(horizontal = 8.dp)) {
                CommentImagePickerRow(
                    size = 50,
                    imageInputs = imageInputs.map {
                        CdnImage.builder()
                            .url(it.url)
                            .cdnId(it.cdnId)
                            .width(it.width)
                            .height(it.height)
                            .build()
                    },
                    showDelete = true,
                    onDelete = { imageToDelete ->
                        imageInputs = imageInputs.filter { it.cdnId != imageToDelete.cdnId }
                    }
                )
            }
        }

        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier
                .fillMaxWidth()
                .padding(start = 12.dp, end = 12.dp, top = 12.dp, bottom = 16.dp)
        ) {
            ProfileImageComponent(profileAvatar, 36)

            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .weight(1f)
                    .padding(start = 8.dp)
            ) {
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .padding(end = 8.dp)
                ) {
                    BasicTextField(
                        value = commentText,
                        onValueChange = onCommentTextChanged,
                        modifier = Modifier
                            .fillMaxWidth()
                            .onFocusChanged { focusState -> isFocused = focusState.isFocused }
                            .background(
                                color = MaterialTheme.colorScheme.surfaceVariant,
                                shape = RoundedCornerShape(5.dp)
                            )
                            .border(
                                width = 0.7.dp,
                                color = MaterialTheme.colorScheme.surfaceContainerLow,
                                shape = RoundedCornerShape(5.dp)
                            )
                            .padding(vertical = 10.dp, horizontal = 14.dp),
                        textStyle = TextStyle(color = MaterialTheme.colorScheme.onSurface),
                        cursorBrush = SolidColor(MaterialTheme.colorScheme.onBackground),
                        decorationBox = { innerTextField ->
                            Box {
                                if (commentText.isEmpty() && !isFocused) {
                                    Text(
                                        text = stringResource(R.string.add_a_comment),
                                        color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.5f)
                                    )
                                }
                                innerTextField()
                            }
                        }
                    )
                }

                if (showImagePicker) {
                    Box(modifier = Modifier.padding(horizontal = 6.dp)) {
                        CdnImagePicker(
                            multiSelection = true,
                            onChange = { selectedImages ->
                                isImageProcessing = false
                                imageInputs = imageInputs + selectedImages
                            },
                            onProcessingStateChange = { processingState ->
                                isImageProcessing = processingState
                            }
                        )
                    }
                }

                Button(
                    onClick = {
                        fun create() {
                            if (commentText.isNotEmpty() || imageInputs.isNotEmpty()) {
                                onSend()
                                imageInputs = emptyList()
                                isFocused = false
                            }
                        }
                        coroutineScope.launch {
                            if (requiredEntitlements.contains(Entitlement.ULTRA)) {
                                paywallProvider.showUltraPaywall()
                            } else {
                                paywallProvider.showPaywallForLockedContent(
                                    entitlements = requiredEntitlements,
                                    placement = OfferPlacement.MASTERY,
                                    validEntitlementsClickHandler = { create() },
                                    onComplete = { hasPurchased ->
                                        if (hasPurchased) {
                                            create()
                                        }
                                    }
                                )
                            }
                        }
                    },
                    enabled = commentText.isNotEmpty() || imageInputs.isNotEmpty(),
                    modifier = Modifier.size(32.dp),
                    colors = ButtonDefaults.buttonColors(
                        backgroundColor = if (commentText.isNotEmpty() || imageInputs.isNotEmpty()) {
                            MaterialTheme.colorScheme.primary
                        } else {
                            MaterialTheme.colorScheme.surfaceVariant
                        }
                    ),
                    contentPadding = PaddingValues(0.dp),
                    shape = RoundedCornerShape(8.dp)
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Outlined.Send,
                        contentDescription = "send message icon",
                        tint = Color.White
                    )
                }
            }
        }
    }
}
