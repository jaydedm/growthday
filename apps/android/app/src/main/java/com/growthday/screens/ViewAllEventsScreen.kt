package com.growthday.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.growthday.R
import com.growthday.models.Event
import com.growthday.models.ViewAllEventsScreenModel
import com.growthday.models.state.EventRSVPState
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.services.api.FetchStatus
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.event.EventCard

@Composable
fun ViewAllEventsScreen(
    viewModel: ViewAllEventsScreenModel = viewModel(),
) {
    val entities = viewModel.events.observeAsState()
    val status = viewModel.eventsFetchStatus.observeAsState()
    val rsvpStates by viewModel.eventRSVPStates.collectAsState()
    val navController = LocalAuthNavController.current

    Box(
        Modifier
            .fillMaxSize()
            .background(color = MaterialTheme.colorScheme.background),
    ) {
        Column(
            Modifier.padding(vertical = 10.dp)
        ) {
            AllEventsHeader {
                navController.popBackStack()
            }

            when (status.value) {
                FetchStatus.LOADING_DATA -> {
                    Box(
                        modifier = Modifier.fillMaxSize(),
                        contentAlignment = Alignment.Center
                    ) {
                        CircularProgressIndicator()
                    }
                }

                FetchStatus.SUCCESS -> {
                    entities.value?.let {
                        EventsList(
                            events = it,
                            rsvpStates = rsvpStates,
                            rsvp = viewModel::rsvpEvent,
                            onNavigateToDetails = {
                                navController.navigate("${Screen.EventDetails.route}/$it")
                            }
                        )
                    } ?: run {
                        EmptyScreen()
                    }
                }

                FetchStatus.NO_RESULTS -> {
                    EmptyScreen()
                }

                else -> {
                    ErrorScreen()
                }
            }
        }
    }
}

@Composable
private fun ErrorScreen() {
    Box(
        modifier = Modifier.fillMaxSize(),
        contentAlignment = Alignment.TopCenter
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = stringResource(R.string.something_went_wrong),
            )
        }
    }
}

@Composable
private fun EmptyScreen() {
    Box(
        modifier = Modifier.fillMaxSize(),
        contentAlignment = Alignment.TopCenter
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(stringResource(R.string.no_items_available))
        }
    }
}

@Composable
fun EventsList(
    events: List<Event>,
    rsvpStates: Map<String, EventRSVPState>,
    rsvp: (Event) -> Unit,
    onNavigateToDetails: (String) -> Unit,
) {
    Box(Modifier.fillMaxSize(), contentAlignment = Alignment.TopCenter) {
        LazyColumn(
            contentPadding = PaddingValues(vertical = 16.dp),
        ) {
            items(events) { event ->
                val rsvpState = rsvpStates[event.id] ?: EventRSVPState(eventId = event.id)
                EventCard(
                    isHorizontalList = false,
                    event = event,
                    rsvpState = rsvpState,
                    onRsvp = { rsvp(event) },
                    onNavigateToDetails = onNavigateToDetails
                )
            }
        }
    }
}

@Composable
fun AllEventsHeader(navigateUp: () -> Unit) {
    Row(
        Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        IconButton(
            onClick = { navigateUp() }
        ) {
            Icon(
                imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                contentDescription = stringResource(R.string.back_nav_content_desc)
            )
        }
        Text(
            text = stringResource(R.string.all_workshops),
            style = typography(TextVariant.Heading3),
            textAlign = TextAlign.Left
        )
    }
}
