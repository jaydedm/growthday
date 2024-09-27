package com.growthday.views

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.Send
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.text.input.TextFieldValue
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.amplifyframework.core.model.LoadedModelReference
import com.amplifyframework.datastore.generated.model.Comment
import com.amplifyframework.datastore.generated.model.CommentParentType
import com.growthday.models.CommentViewModel
import com.growthday.models.ImageInput
import com.growthday.utils.Formatters
import com.growthday.views.modifiers.TextField
import com.growthday.views.modifiers.TextFieldType
import dev.jeziellago.compose.markdowntext.MarkdownText
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

@Composable
fun CommentListView(
    parentId: String,
    navigateToPublicProfile: (String) -> Unit,
) {
    val commentViewModel: CommentViewModel = viewModel()
    val comments by commentViewModel.comments.collectAsState()
    val isLoading by commentViewModel.isLoading.collectAsState()

    val focusManager = LocalFocusManager.current
    var textState by remember { mutableStateOf(TextFieldValue("")) }
    val listState = rememberLazyListState()
    val commentInputHeight = 114.dp
    val scope = rememberCoroutineScope()

    LaunchedEffect(parentId) {
        commentViewModel.getCommentList(parentId)
        commentViewModel.subscribe(parentId)
    }

    LaunchedEffect(comments) {
        comments.let { commentList ->
            if (commentList.isNotEmpty()) {
                listState.scrollToItem(commentList.size.minus(1))
            }
        }
    }

    fun handleFocusChange() {
        scope.launch {
            delay(300)
            comments.let { commentList ->
                if (commentList.isNotEmpty()) {
                    listState.scrollToItem(commentList.size.minus(1))
                }
            }
        }
    }

    fun createComment() {
        commentViewModel.create(
            content = textState.text,
            parentId = parentId,
            parentType = CommentParentType.ENTITY
        )
        focusManager.clearFocus()
        textState = TextFieldValue("")
    }

    Box(
        modifier = Modifier
            .imePadding()
            .navigationBarsPadding()
    ) {
        if (isLoading) {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator()
            }
        } else {
            LazyColumn(
                modifier = Modifier
                    .padding(bottom = commentInputHeight)
                    .fillMaxHeight(),
                state = listState
            ) {
                comments.forEach { comment ->
                    item {
                        CommentView(
                            comment = comment,
                            navigateToPublicProfile = navigateToPublicProfile
                        )
                    }
                }
            }

            Column(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .wrapContentHeight()
            ) {
                HorizontalDivider()
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(MaterialTheme.colorScheme.background)
                        .padding(vertical = 16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    TextField(
                        value = textState.text,
                        onValueChange = { newText ->
                            textState = TextFieldValue(newText)
                        },
                        modifier = Modifier
                            .weight(.1f)
                            .padding(horizontal = 12.dp)
                            .onFocusChanged { handleFocusChange() },
                        label = { Text("Add a comment...") },
                        type = TextFieldType.Search
                    )
                    IconButton(
                        onClick = { createComment() },
                        modifier = Modifier
                            .width(56.dp)
                            .padding(bottom = 8.dp)
                            .size(56.dp)
                            .background(Color(0xFF4285F4), shape = MaterialTheme.shapes.medium)
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Rounded.Send,
                            contentDescription = "Send",
                            tint = Color.White,
                            modifier = Modifier.size(28.dp)
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun CommentView(
    comment: Comment,
    navigateToPublicProfile: (String) -> Unit,
) {
    val name = remember { mutableStateOf("GrowthDay Striver") }
    val imageKey: MutableState<String?> = remember { mutableStateOf(null) }
    val author = (comment.author as? LoadedModelReference)?.value

    LaunchedEffect(comment) {
        author?.displayName?.let {
            name.value = it
        }

        author?.profileImage?.s3Key?.let {
            imageKey.value = it
        }
    }

    Row(
        horizontalArrangement = Arrangement.Start,
        modifier = Modifier
            .padding(vertical = 12.dp)
            .padding(horizontal = 16.dp)
            .fillMaxWidth()
            .clickable {
                author?.owner?.let {
                    navigateToPublicProfile(it)
                }
            }
    ) {
        Column(modifier = Modifier.padding(end = 12.dp)) {
            if (imageKey.value != null) {
                ImageViewer(
                    imageInput = ImageInput(
                        height = 40,
                        width = 40,
                        url = imageKey.value ?: ""
                    ),
                    height = 40.dp,
                    width = 40.dp,
                    enableFullScreen = false,
                    cornerRadius = 100.dp
                )
            } else {
                Canvas(modifier = Modifier.size(40.dp)) {
                    drawCircle(
                        color = Color.LightGray,
                        radius = size.minDimension / 2
                    )
                }
            }
        }
        Column {
            Row(modifier = Modifier.padding(bottom = 8.dp)) {
                Text(text = name.value, modifier = Modifier.padding(end = 8.dp))
                Text(text = Formatters.howLongAgo(comment.createdAt))
            }
            MarkdownText(markdown = comment.content, modifier = Modifier.padding(bottom = 8.dp))
            Text(text = "Like", modifier = Modifier.clickable { println("like") })
        }
    }
}
