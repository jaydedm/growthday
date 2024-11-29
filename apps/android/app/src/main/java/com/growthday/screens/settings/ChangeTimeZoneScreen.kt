package com.growthday.screens.settings

import ToolBar
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Button
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.amplifyframework.auth.result.step.AuthUpdateAttributeStep
import com.growthday.LocalAuthSession
import com.growthday.R
import com.growthday.models.SnackbarManager
import com.growthday.models.Timezone
import com.growthday.models.Timezone.Companion.getAllTimezones
import com.growthday.navigation.LocalAuthNavController
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.modifiers.TextField
import com.growthday.views.modifiers.TextFieldModifiers.textFieldDefault
import com.growthday.views.modifiers.TextFieldType
import kotlinx.coroutines.launch

@Composable
fun ChangeTimezoneScreen() {
    val youNavController = LocalAuthNavController.current
    val authSession = LocalAuthSession.current
    var selectedTimezone by remember { mutableStateOf<Timezone?>(null) }
    var searchQuery by remember { mutableStateOf("") }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()
    val successMessage = stringResource(id = R.string.timezone_changed_successfully)
    val invalidMessage = stringResource(id = R.string.please_select_a_timezone)

    val allTimezones = getAllTimezones()
    val filteredTimezones = if (searchQuery.isEmpty()) {
        allTimezones
    } else {
        allTimezones.filter {
            it.name.contains(searchQuery, ignoreCase = true) ||
                it.title.contains(searchQuery, ignoreCase = true) ||
                it.place.contains(searchQuery, ignoreCase = true) ||
                it.code.contains(searchQuery, ignoreCase = true) ||
                it.offset.contains(searchQuery, ignoreCase = true)
        }
    }

    suspend fun saveTimezone() {
        selectedTimezone?.let { timezone ->
            val response = authSession.updateTimezone(timezone.title)
            if (response.nextStep.updateAttributeStep == AuthUpdateAttributeStep.DONE) {
                authSession.timezone.postValue(timezone.title)
                youNavController.popBackStack()
                SnackbarManager.show(successMessage)
            }
        }
    }

    fun handleSave() {
        errorMessage = null

        if (selectedTimezone == null) {
            SnackbarManager.show(invalidMessage)
            return
        }

        scope.launch {
            saveTimezone()
        }
    }

    Scaffold(
        topBar = {
            ToolBar(
                isVisible = true,
                title = "Timezone",
                onBackClick = { youNavController.popBackStack() },
                actions = {
                    ChangeTimezoneActions(
                        buttonTitle = stringResource(id = R.string.save),
                        onClick = { handleSave() }
                    )
                }
            )
        }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .padding(top = innerPadding.calculateTopPadding())
                .padding(horizontal = 16.dp)
                .fillMaxSize()
        ) {
            TextField(
                modifier = Modifier
                    .fillMaxWidth()
                    .textFieldDefault(),
                type = TextFieldType.Default,
                value = searchQuery,
                isError = false,
                onValueChange = {
                    searchQuery = it
                },
            ) {
                Row {
                    Icon(
                        imageVector = Icons.Default.Search,
                        contentDescription = "Search Icon",
                        tint = Color.Gray,
                        modifier = Modifier.padding(end = 8.dp)
                    )
                    Text(
                        text = stringResource(R.string.select_timezone),
                        style = typography(textVariant = TextVariant.Body),
                        color = MaterialTheme.colorScheme.tertiary
                    )
                }
            }

            Spacer(modifier = Modifier.height(8.dp))

            LazyColumn(
                modifier = Modifier.weight(1f)
            ) {
                items(filteredTimezones) { timezone ->
                    TimezoneListItem(
                        timezone = timezone,
                        selectedTimezone = selectedTimezone,
                        onItemClick = { selected ->
                            selectedTimezone = selected
                        }
                    )
                    HorizontalDivider()
                }
            }

            if (errorMessage != null) {
                Text(
                    text = errorMessage!!,
                    color = MaterialTheme.colorScheme.error,
                    style = MaterialTheme.typography.bodySmall,
                    modifier = Modifier.padding(top = 8.dp)
                )
            }
        }
    }
}

@Composable
private fun ChangeTimezoneActions(buttonTitle: String, onClick: () -> Unit) {
    Button(
        onClick = {
            onClick()
        }
    ) {
        Text(buttonTitle)
    }
}

@Composable
fun TimezoneListItem(
    timezone: Timezone,
    selectedTimezone: Timezone?,
    onItemClick: (Timezone) -> Unit,
    modifier: Modifier = Modifier,
) {
    val isSelected = timezone == selectedTimezone
    val backgroundColor = if (isSelected) MaterialTheme.colorScheme.surface else Color.Transparent

    Row(
        modifier = modifier
            .fillMaxWidth()
            .clickable { onItemClick(timezone) }
            .background(backgroundColor)
            .padding(top = 16.dp, bottom = 16.dp, start = 16.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Column {
            Text(
                text = timezone.title,
                style = typography(textVariant = TextVariant.Body)
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = timezone.offset,
                style = typography(textVariant = TextVariant.Caption),
                color = MaterialTheme.colorScheme.tertiary
            )
        }
        Icon(
            painter = painterResource(id = R.drawable.ic_chevron_forward),
            contentDescription = null,
            modifier = Modifier.size(20.dp),
        )
    }
}
