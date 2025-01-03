package com.growthday.views.journal

import RichTextEditor
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.amplifyframework.storage.StorageAccessLevel
import com.growthday.R
import com.growthday.enums.OfferPlacement
import com.growthday.models.ImageInput
import com.growthday.views.ImagePicker
import com.growthday.views.LocalPaywallProviderModel
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonType

@Composable
fun JournalEditor(
    questions: List<String>,
    responses: List<String>,
    onTextChanged: (Int, String) -> Unit,
    onSubmit: (List<String>) -> Unit,
    isSaveEnabled: Boolean,
    buttonLabel: String,
    onImageAdd: (List<ImageInput>) -> Unit,
    currentQuestionIndex: Int,
    setCurrentQuestionIndex: (Int) -> Unit,
    maxImageCount: Int,
    containerModifier: Modifier? = Modifier,
    imageUrl: String? = null,
    isPromptSelected: Boolean = true,
) {
    val focusedEditorIndex = remember { mutableIntStateOf(0) }

    val defaultContainerModifier = Modifier
        .fillMaxWidth()
        .consumeWindowInsets(PaddingValues(bottom = 56.dp))
        .imePadding()
        .padding(horizontal = 16.dp)
        .padding(bottom = 16.dp)

    val finalModifier = if (containerModifier != null) {
        defaultContainerModifier.then(containerModifier)
    } else {
        defaultContainerModifier
    }

    Box(
        modifier = finalModifier
    ) {
        Column {
            questions.forEachIndexed { index, question ->
                if (index == currentQuestionIndex) {
                    if (imageUrl != null) {
                        JournalImagePrompt(
                            label = question,
                            imageUrl = imageUrl,
                            modifier = Modifier.padding(vertical = 8.dp)
                        )
                    } else if (question.isNotEmpty()) {
                        Text(
                            question,
                            style = MaterialTheme.typography.bodyMedium,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    Box {
                        if (responses.getOrElse(index) { "" }.isEmpty()) {
                            Text(
                                stringResource(R.string.journals_write_placeholder),
                                style = MaterialTheme.typography.bodyMedium,
                                modifier = Modifier.then(
                                    if (!isPromptSelected) {
                                        Modifier
                                    } else {
                                        Modifier.padding(vertical = 10.dp)
                                    }
                                )
                            )
                        }
                        RichTextEditor(
                            initialText = responses.getOrElse(index) { "" },
                            modifier = Modifier
                                .fillMaxSize()
                                .background(Color.Transparent)
                                .padding(bottom = 40.dp),
                            onTextChanged = { newValue ->
                                onTextChanged(index, newValue)
                                println(newValue)
                            },
                            autoFocus = index > 0,
                            showToolbarAlways = true,
                            autoBlur = false,
                            removeSuggestions = !isPromptSelected
                        )
                    }
                }
            }
        }
        JournalEditorFooter(
            questions = questions,
            currentQuestionIndex = currentQuestionIndex,
            onNavigationDotTap = { index ->
                focusedEditorIndex.intValue = index
                setCurrentQuestionIndex(focusedEditorIndex.intValue)
            },
            onNextClick = {
                if (focusedEditorIndex.intValue < questions.size - 1) {
                    focusedEditorIndex.intValue++
                    setCurrentQuestionIndex(focusedEditorIndex.intValue)
                } else {
                    onSubmit(responses)
                }
            },
            isSaveEnabled = isSaveEnabled,
            buttonLabel = buttonLabel,
            onImageAdd = onImageAdd,
            maxImageCount = maxImageCount
        )
    }
}

@Composable
fun JournalEditorFooter(
    questions: List<String>,
    currentQuestionIndex: Int,
    onNavigationDotTap: (Int) -> Unit,
    onNextClick: () -> Unit,
    isSaveEnabled: Boolean,
    buttonLabel: String,
    onImageAdd: (List<ImageInput>) -> Unit,
    maxImageCount: Int,

    ) {
    val paywallProvider = LocalPaywallProviderModel.current

    Row(
        modifier = Modifier.fillMaxSize(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.Bottom
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(40.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            if (maxImageCount > 0) {
                ImagePicker(
                    multiSelection = true,
                    onChange = onImageAdd,
                    featureName = "journal",
                    access = StorageAccessLevel.PRIVATE
                ) {}
            }
            if (questions.size > 1) {
                JournalNavigationDots(
                    questions = questions,
                    currentQuestionIndex = currentQuestionIndex,
                    onNavigationDotTap = onNavigationDotTap
                )
            } else {
                Spacer(modifier = Modifier)
            }
            Button(
                onClick = {
                    paywallProvider.showPaywallForLockedContent(
                        placement = OfferPlacement.JOURNAL,
                        validEntitlementsClickHandler = onNextClick,
                        onComplete = { hasPurchased ->
                            if (hasPurchased) onNextClick()
                        }
                    )
                },
                enabled = currentQuestionIndex < (questions.size - 1) || isSaveEnabled,
                modifier = Modifier,
                type = ButtonType.Primary,
            ) {
                Text(if (currentQuestionIndex < questions.size - 1) stringResource(R.string.next) else buttonLabel)
            }
        }
    }
}

@Composable
fun JournalNavigationDots(
    questions: List<String>,
    currentQuestionIndex: Int,
    onNavigationDotTap: (Int) -> Unit,
) {
    Row {
        repeat(questions.size) { index ->
            Spacer(modifier = Modifier.width(4.dp))
            Box(
                modifier = Modifier
                    .size(8.dp)
                    .clip(CircleShape)
                    .background(if (index == currentQuestionIndex) Color.Red else Color.Gray)
                    .clickable { onNavigationDotTap(index) }
            )
        }
    }
}
