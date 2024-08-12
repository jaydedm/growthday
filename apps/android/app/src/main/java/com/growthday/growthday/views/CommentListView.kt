package com.growthday.growthday.views

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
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
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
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
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.Comment
import com.amplifyframework.datastore.generated.model.CommentParentType
import com.growthday.growthday.models.CommentViewModel
import com.growthday.growthday.utils.Formatters
import com.growthday.growthday.views.modifiers.TextField
import com.growthday.growthday.views.modifiers.TextFieldType
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.time.Instant
import java.time.temporal.ChronoUnit
import kotlin.math.abs
import kotlin.math.floor

@Composable
fun CommentListView(
    parentId: String,
    parentType: CommentParentType
) {
    val commentViewModel: CommentViewModel = viewModel()
    val comments by commentViewModel.comments.collectAsState()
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
        comments?.let { commentList ->
            if (commentList.isNotEmpty()) {
                listState.scrollToItem(commentList.size.minus(1))
            }
        }
    }

    fun handleFocusChange() {
        scope.launch {
            delay(300)
            comments?.let { commentList ->
                if (commentList.isNotEmpty()) {
                    listState.scrollToItem(commentList.size.minus(1))
                }
            }
        }
    }

    fun createComment() {
        commentViewModel.create(content = textState.text, parentId = parentId, parentType = CommentParentType.ENTITY)
        focusManager.clearFocus()
        textState = TextFieldValue("")
    }

    Box(modifier = Modifier
        .imePadding()
        .navigationBarsPadding(),) {
        LazyColumn(
            modifier = Modifier
                .padding(bottom = commentInputHeight)
                .fillMaxHeight(),
            contentPadding = PaddingValues(
                start = 24.dp,
                end = 12.dp
            ),
            state = listState
        ) {
            comments?.forEach { comment ->
                item {
                    CommentView(comment)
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
                    .padding(horizontal = 4.dp)
                    .padding(vertical = 4.dp),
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
                        .padding(end = 12.dp)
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

@Composable
fun CommentView(comment: Comment) {
    Row(modifier = Modifier
        .padding(16.dp)
        .fillMaxWidth()) {
        Column(modifier = Modifier.padding(end = 16.dp)) {
            Canvas(modifier = Modifier.size(40.dp)) {
                drawCircle(
                    color = Color.Black,
                    radius = size.minDimension / 2
                )
            }
        }
        Column {
            Row(modifier = Modifier.padding(bottom = 8.dp)) {
                Text(text = "Chris Windings", modifier = Modifier.padding(end = 8.dp))
                Text(text = Formatters.howLongAgo(comment.createdAt))
            }
            Text(text = comment.content, modifier = Modifier.padding(bottom = 8.dp))
            Text(text = "Like", modifier = Modifier.clickable { println("like") })
        }
    }
}
