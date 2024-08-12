package com.growthday.growthday.views.player

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.KeyboardArrowUp
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.ListItem
import androidx.compose.material3.ListItemColors
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.viewmodel.compose.viewModel
import com.growthday.growthday.models.CourseOutline
import com.growthday.growthday.models.CourseOutlineViewModel
import com.growthday.growthday.models.RecentlyPlayedModel
import com.growthday.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.growthday.styles.TextVariant
import com.growthday.growthday.styles.typography
import kotlinx.coroutines.launch

@Composable
fun CourseOutlineView() {
    val playerModel = rememberPlayerViewModel()
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
    val courseOutlineViewModel: CourseOutlineViewModel = viewModel()
    val outline by courseOutlineViewModel.outline.observeAsState(null)
    val recentlyPlayed by playerModel.recentlyPlayed.observeAsState(null)

    LaunchedEffect(currentMediaItem, recentlyPlayed) {
        courseOutlineViewModel.updateOutline(currentMediaItem, recentlyPlayed)
    }

    DisposableEffect(Unit) {
        onDispose {
            courseOutlineViewModel.clear()
        }
    }

    outline?.let { courseOutline ->
        if (courseOutline.lessons.isNotEmpty()) {
            LazyColumn {
                items(courseOutline.lessons) {
                    OutlineLessonView(lesson = it)
                }
            }
        }

        if (courseOutline.chapters.isNotEmpty()) {
            LazyColumn {
                items(courseOutline.chapters) {
                    OutlineChapterView(it)
                }
            }
        }
    }
}

@Composable
private fun OutlineChapterView(chapter: CourseOutline.Chapter) {
    val playerModel = rememberPlayerViewModel()
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
    val initialExpanded =
        chapter.lessons.firstOrNull { it.lessonId == currentMediaItem?.mediaId }?.let { true }
            ?: false
    val expandedState = remember { mutableStateOf(initialExpanded) }
    val expanded by expandedState

    Column(modifier = Modifier.background(MaterialTheme.colorScheme.surfaceContainerLow)) {
        Row {
            ListItem(
                modifier = Modifier.clickable { expandedState.value = !expanded },
                headlineContent = {
                    Text(
                        text = chapter.title,
                        style = typography(textVariant = TextVariant.Heading4),
                        modifier = Modifier
                            .padding(8.dp)
                    )
                },
                trailingContent = {
                    if (expanded) {
                        Icon(
                            imageVector = Icons.Filled.KeyboardArrowUp,
                            contentDescription = "Expand Chapter Dropdown Arrow",
                        )
                    } else {
                        Icon(
                            imageVector = Icons.Filled.KeyboardArrowDown,
                            contentDescription = "Expand Chapter Dropdown Arrow",
                        )
                    }
                }
            )
        }

        AnimatedVisibility(visible = expanded) {
            Column(modifier = Modifier.padding(start = 16.dp)) {
                chapter.lessons.forEach { lesson ->
                    OutlineLessonView(lesson = lesson)
                }
            }
        }
    }
}

@Composable
private fun OutlineLessonView(lesson: CourseOutline.Lesson) {
    val scope = rememberCoroutineScope()
    val playerModel = rememberPlayerViewModel()
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
    val isPlaying = currentMediaItem?.mediaId == lesson.lessonId

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(MaterialTheme.colorScheme.surfaceContainerLow)
            .clickable {
                scope.launch {
                    lesson.progress.postValue(0.0)
                    playerModel.changeTrack(lesson.lessonId)
                }
            },
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        ListItem(
            colors = ListItemColors(
                containerColor = MaterialTheme.colorScheme.surfaceContainerLow,
                headlineColor = Color.Unspecified,
                trailingIconColor = Color.Unspecified,
                disabledHeadlineColor = Color.Unspecified,
                disabledTrailingIconColor = Color.Unspecified,
                disabledLeadingIconColor = Color.Unspecified,
                leadingIconColor = Color.Unspecified,
                overlineColor = Color.Unspecified,
                supportingTextColor = Color.Unspecified
            ),
            headlineContent = {
                Text(
                    text = lesson.title,
                    style = typography(textVariant = TextVariant.Heading5),
                    color = if (isPlaying) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurface,
                    modifier = Modifier
                        .padding(8.dp)
                )
            },
            trailingContent = {
                LessonProgressIndicator(progressState = lesson.progress)
            }
        )
    }
}

@Composable
private fun LessonProgressIndicator(progressState: MutableLiveData<Double>) {
    val progress by progressState.observeAsState(0.0)
    Box(
        modifier = Modifier
            .padding(8.dp)
            .size(30.dp)
    ) {
        progress?.let {
            when (it) {
                in 0.0..RecentlyPlayedModel.COMPLETION_THRESHOLD -> {
                    CircularProgressIndicator(
                        progress = { progress?.div(100)?.toFloat() ?: 0f },
                        trackColor = Color.LightGray,
                        strokeWidth = 3.dp,
                    )
                }

                in RecentlyPlayedModel.COMPLETION_THRESHOLD..100.0 -> {
                    Icon(
                        imageVector = Icons.Filled.Check,
                        contentDescription = "Lesson complete",
                        tint = Color.White,
                        modifier = Modifier
                            .background(Color.Green, shape = CircleShape)
                            .fillMaxSize()
                    )
                }

                else -> {}
            }
        }
    }
}
