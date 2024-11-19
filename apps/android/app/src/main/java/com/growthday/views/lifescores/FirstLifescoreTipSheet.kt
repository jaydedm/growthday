package com.growthday.views.lifescores

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material3.BottomSheetDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.models.LifescoreType
import com.growthday.navigation.LocalLifescoreViewModelProvider
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FirstLifescoreTipSheet() {
    val viewModel = LocalLifescoreViewModelProvider.current
    val lifescoreType by viewModel.lifescoreType.collectAsState()
    var isActionSheetPresented by remember { mutableStateOf(false) }
    val modalBottomSheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    val x = stringResource(R.string.lifescore_first_daily_assessment_title)
    Box {
        if (isActionSheetPresented) {
            ModalBottomSheet(
                onDismissRequest = {
                    isActionSheetPresented = false
                },
                sheetState = modalBottomSheetState,
                dragHandle = { BottomSheetDefaults.DragHandle() },
                containerColor = MaterialTheme.colorScheme.background
            ) {
                SheetContent()
            }
        }

        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.padding(horizontal = 16.dp)
        ) {
            if (lifescoreType == LifescoreType.DAILY) {
                FirstLifescoreTipHeader(stringResource(R.string.lifescore_first_daily_assessment_title))
            } else {
                FirstLifescoreTipHeader(stringResource(R.string.lifescore_first_whole_life_assessment_title))
            }

            Text(
                text = stringResource(R.string.lifescore_first_lifescore_assessment_description),
                style = typography(textVariant = TextVariant.BodySmall),
                textAlign = TextAlign.Center,
                modifier = Modifier.padding(vertical = 12.dp)
            )

            Text(
                text = stringResource(R.string.lifescore_first_lifescore_cta),
                style = typography(textVariant = TextVariant.BodySmall),
                color = MaterialTheme.colorScheme.primary,
                textAlign = TextAlign.Center,
                modifier = Modifier
                    .clickable {
                        isActionSheetPresented = true
                    }
            )
        }
    }
}

@Composable
fun FirstLifescoreTipHeader(header: String) {
    Text(
        text = header,
        style = typography(textVariant = TextVariant.Heading3),
        textAlign = TextAlign.Center,
    )
}

enum class SheetContentState() {
    CHOOSE_DAILY_OR_WHOLE_LIFE,
    DAILY,
    WHOLE_LIFE
}

@Composable
fun SheetContent() {

    var sheetContentState by remember { mutableStateOf(SheetContentState.CHOOSE_DAILY_OR_WHOLE_LIFE) }

    val onChangeSheetContent = fun(targetSheetContentState: SheetContentState) {
        sheetContentState = targetSheetContentState
    }

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp),
    ) {
        when (sheetContentState) {
            SheetContentState.CHOOSE_DAILY_OR_WHOLE_LIFE -> {
                ChooseDailyOrWholeLifeSheetContent(onChangeSheetContent)
            }

            SheetContentState.DAILY -> {
                DailySheetContent(onChangeSheetContent)
            }

            SheetContentState.WHOLE_LIFE -> {
                WholeLifeSheetContent(onChangeSheetContent)
            }
        }
    }
}

@Composable
fun ChooseDailyOrWholeLifeSheetContent(
    onChangeSheetContent: (sheetContentState: SheetContentState) -> Unit
) {
    Row(
        modifier = Modifier
            .clip(RoundedCornerShape(10.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant)
            .fillMaxWidth()
            .padding(16.dp)
            .clickable {
                onChangeSheetContent(SheetContentState.DAILY)
            }
    ) {
        Icon(
            imageVector = Icons.Outlined.Info,
            contentDescription = stringResource(R.string.lifescore_first_daily_lifescore_info_icon),
            modifier = Modifier.size(28.dp)
        )
        Text(
            text = stringResource(R.string.lifescore_first_daily_lifescore_info),
            modifier = Modifier.padding(start = 8.dp)
        )
    }
    HorizontalDivider()
    Row(
        modifier = Modifier
            .clip(RoundedCornerShape(10.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant)
            .fillMaxWidth()
            .padding(16.dp)
            .clickable {
                onChangeSheetContent(SheetContentState.WHOLE_LIFE)
            }
    ) {
        Icon(
            imageVector = Icons.Outlined.Info,
            contentDescription = stringResource(R.string.lifescore_first_whole_life_lifescore_info_icon),
            modifier = Modifier.size(28.dp)
        )
        Text(
            text = stringResource(R.string.lifescore_first_whole_life_lifescore_info),
            modifier = Modifier.padding(start = 8.dp)
        )
    }
}

@Composable
fun DailySheetContent(
    onChangeSheetContent: (sheetContentState: SheetContentState) -> Unit
) {
    Column(
        modifier = Modifier.padding(horizontal = 8.dp)
    ) {
        Row(
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier.fillMaxWidth()
        ) {
            Text(
                text = stringResource(R.string.lifescore_first_daily_lifescore_info),
                style = typography(textVariant = TextVariant.Heading3)
            )
            Icon(
                imageVector = Icons.Outlined.Close,
                contentDescription = stringResource(R.string.lifescore_sheet_selection_close_icon),
                modifier = Modifier
                    .size(28.dp)
                    .clickable {
                        onChangeSheetContent(SheetContentState.CHOOSE_DAILY_OR_WHOLE_LIFE)
                    }
            )
        }
        HorizontalDivider(Modifier.padding(vertical = 16.dp))
        Text(
            text = stringResource(R.string.lifescore_first_daily_lifescore_tip)
        )
    }
}

@Composable
fun WholeLifeSheetContent(
    onChangeSheetContent: (sheetContentState: SheetContentState) -> Unit
) {
    Column(
        modifier = Modifier.padding(horizontal = 8.dp)
    ) {
        Row(
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier.fillMaxWidth()
        ) {
            Text(
                text = stringResource(R.string.lifescore_first_whole_life_lifescore_info),
                style = typography(textVariant = TextVariant.Heading3)
            )
            Icon(
                imageVector = Icons.Outlined.Close,
                contentDescription = stringResource(R.string.lifescore_sheet_selection_close_icon),
                modifier = Modifier
                    .size(28.dp)
                    .clickable {
                        onChangeSheetContent(SheetContentState.CHOOSE_DAILY_OR_WHOLE_LIFE)
                    }
            )
        }
        HorizontalDivider(Modifier.padding(vertical = 16.dp))
        Column {
            Text(
                text = stringResource(R.string.lifescore_first_whole_life_lifescore_tip_part_1)
            )
            Row(Modifier.padding(vertical = 16.dp)) {}
            Text(
                text = stringResource(R.string.lifescore_first_whole_life_lifescore_tip_part_2)
            )
            Row(Modifier.padding(vertical = 16.dp)) {}
            Text(
                text = stringResource(R.string.lifescore_first_whole_life_lifescore_tip_part_3)
            )
        }
    }
}
