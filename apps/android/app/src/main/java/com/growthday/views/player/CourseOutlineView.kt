package com.growthday.views.player

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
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
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.growthday.models.Chapter
import com.growthday.models.CourseOutlineViewModel
import com.growthday.models.Lesson
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.certificates.CourseCertificateBanner
import kotlinx.coroutines.launch

@Composable
fun CourseOutlineView(
    viewModel: CourseOutlineViewModel = viewModel(),
) {
    val playerModel = rememberPlayerViewModel()
    val state by viewModel.state.collectAsState()
    val scope = rememberCoroutineScope()

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Top,
        modifier = Modifier
            .fillMaxSize()
            .navigationBarsPadding()
    ) {
        if (state.isLoading) {
            CircularProgressIndicator()
        } else {
            state.courseOutline?.let { courseOutline ->
                if (courseOutline.certificate != null) {
                    CourseCertificateBanner(certificate = courseOutline.certificate)
                }
                LazyColumn {
                    if (courseOutline.lessons.isNotEmpty()) {
                        items(courseOutline.lessons) { lesson ->
                            OutlineLessonView(
                                lesson = lesson,
                                onLessonUpdate = { lessonId ->
                                    viewModel.updateLessonProgress(lessonId, 0.0)
                                    scope.launch {
                                        playerModel.changeTrack(lessonId)
                                    }
                                }
                            )
                        }
                    }
                    if (courseOutline.chapters.isNotEmpty()) {
                        items(courseOutline.chapters) { chapter ->
                            OutlineChapterView(
                                chapter = chapter,
                                onLessonUpdate = { lessonId ->
                                    viewModel.updateLessonProgress(lessonId, 0.0)
                                    scope.launch {
                                        playerModel.changeTrack(lessonId)
                                    }
                                }
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun OutlineLessonView(
    lesson: Lesson,
    onLessonUpdate: (String) -> Unit,
) {
    val currentMediaItem by rememberPlayerViewModel().currentMediaItem.observeAsState(null)
    val isPlaying = currentMediaItem?.mediaId == lesson.lessonId

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onLessonUpdate(lesson.lessonId) },
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        ListItem(
            colors = ListItemDefaults.colors(
                containerColor = MaterialTheme.colorScheme.background,
            ),
            headlineContent = {
                Text(
                    text = lesson.title,
                    style = typography(textVariant = TextVariant.Heading5),
                    color = if (isPlaying) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurface,
                    modifier = Modifier.padding(8.dp)
                )
            },
            trailingContent = {
                LessonProgressIndicator(lesson)
            }
        )
    }
}

@Composable
private fun OutlineChapterView(
    chapter: Chapter,
    onLessonUpdate: (String) -> Unit,
) {
    val currentMediaItem by rememberPlayerViewModel().currentMediaItem.observeAsState(null)
    val initialExpanded =
        chapter.lessons.firstOrNull { it.lessonId == currentMediaItem?.mediaId } != null
    val expandedState = remember { mutableStateOf(initialExpanded) }
    val expanded by expandedState

    Column(modifier = Modifier.background(MaterialTheme.colorScheme.background)) {
        Row {
            ListItem(
                modifier = Modifier.clickable { expandedState.value = !expanded },
                colors = ListItemDefaults.colors(
                    containerColor = MaterialTheme.colorScheme.background,
                ),
                headlineContent = {
                    Text(
                        text = chapter.title,
                        style = typography(textVariant = TextVariant.Heading4),
                        modifier = Modifier.padding(8.dp)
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
                    OutlineLessonView(
                        lesson = lesson,
                        onLessonUpdate = onLessonUpdate
                    )
                }
            }
        }
    }
}

@Composable
private fun LessonProgressIndicator(lesson: Lesson) {
    Box(
        modifier = Modifier
            .padding(8.dp)
            .size(30.dp)
    ) {
        if (lesson.completeTime != null) {
            Icon(
                imageVector = Icons.Filled.Check,
                contentDescription = "Lesson complete",
                tint = Color.White,
                modifier = Modifier
                    .background(Color.Green, shape = CircleShape)
                    .fillMaxSize()
            )
        } else {
            CircularProgressIndicator(
                progress = { lesson.progress.toFloat() / 100f },
                strokeWidth = 3.dp,
                trackColor = Color.LightGray,
            )
        }
    }
}
