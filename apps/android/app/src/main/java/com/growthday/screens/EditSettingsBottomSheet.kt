package com.growthday.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.models.state.EditSettingsBottomSheetType
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun EditSettingsBottomSheet(
    type: EditSettingsBottomSheetType,
    navigateUp: () -> Unit,
    onSelect: (EditSettingsBottomSheetType) -> Unit,
    onRemove: (EditSettingsBottomSheetType) -> Unit,
    onCreateImage: (EditSettingsBottomSheetType) -> Unit,
) {
    ModalBottomSheet(
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
        onDismissRequest = { navigateUp() },
        shape = RoundedCornerShape(topStart = 16.dp, topEnd = 16.dp),
        scrimColor = Color.Black.copy(alpha = 0.5f),
        containerColor = MaterialTheme.colorScheme.background,
        dragHandle = {}
    ) {
        EditSettingsContent(
            type = type,
            onSelect = onSelect,
            onRemove = onRemove,
            onUpload = onCreateImage,
        )
    }
}

@Composable
private fun EditSettingsContent(
    type: EditSettingsBottomSheetType,
    onSelect: (EditSettingsBottomSheetType) -> Unit,
    onUpload: (EditSettingsBottomSheetType) -> Unit,
    onRemove: (EditSettingsBottomSheetType) -> Unit,
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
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

        Spacer(modifier = Modifier.height(14.dp))

        when (type) {
            EditSettingsBottomSheetType.SETTINGS -> SettingsOptions(
                onSelect = onSelect
            )

            EditSettingsBottomSheetType.AVATAR, EditSettingsBottomSheetType.COVER -> ImageOptions(
                type = type,
                onUpload = onUpload,
                onRemove = onRemove
            )

            else -> {}
        }
    }
}

@Composable
private fun ImageOptions(
    type: EditSettingsBottomSheetType,
    onUpload: (EditSettingsBottomSheetType) -> Unit,
    onRemove: (EditSettingsBottomSheetType) -> Unit,
) {
    UploadImagePhotoItem(type == EditSettingsBottomSheetType.COVER) {
        onUpload(type)
    }

    RemoveImagePhotoItem {
        onRemove(type)
    }
}

@Composable
private fun RemoveImagePhotoItem(
    onRemove: () -> Unit,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onRemove)
            .padding(vertical = 16.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                painter = painterResource(id = R.drawable.ic_trash),
                contentDescription = null,
                modifier = Modifier.size(20.dp),
                tint = MaterialTheme.colorScheme.surfaceDim
            )
            Text(
                text = stringResource(R.string.remove),
                style = typography(textVariant = TextVariant.Body),
                modifier = Modifier.padding(start = 12.dp),
            )
        }
    }
}

@Composable
private fun UploadImagePhotoItem(
    isCover: Boolean,
    onUpload: () -> Unit,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onUpload)
            .padding(vertical = 16.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                painter = painterResource(id = R.drawable.ic_upload),
                contentDescription = null,
                modifier = Modifier.size(20.dp),
                tint = MaterialTheme.colorScheme.surfaceDim
            )
            Text(
                text = if (isCover) {
                    stringResource(R.string.upload_cover_image)
                } else {
                    stringResource(R.string.upload_profile_image)
                },
                style = typography(textVariant = TextVariant.Body),
                modifier = Modifier.padding(start = 12.dp),
            )
        }
    }
}

@Composable
private fun SettingsOptions(onSelect: (EditSettingsBottomSheetType) -> Unit) {
    SettingsItem(title = stringResource(R.string.edit_cover)) {
        onSelect(EditSettingsBottomSheetType.COVER)
    }

    SettingsItem(title = stringResource(R.string.edit_profile_photo)) {
        onSelect(EditSettingsBottomSheetType.AVATAR)
    }

    SettingsItem(title = stringResource(R.string.edit_name)) {
        onSelect(EditSettingsBottomSheetType.NAME)
    }
}

@Composable
private fun SettingsItem(
    title: String,
    onSelect: () -> Unit,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onSelect)
            .padding(vertical = 16.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = title,
            style = typography(textVariant = TextVariant.Body),
        )
    }
}
