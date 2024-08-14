package com.growthday.growthday.views.journal

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.text.ClickableText
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.PrivacyTip
import androidx.compose.material3.BottomSheetDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat.startActivity
import com.growthday.growthday.R
import com.growthday.growthday.styles.DeepBlue
import com.growthday.growthday.styles.Grey70
import com.growthday.growthday.styles.TextVariant
import com.growthday.growthday.styles.typography
import com.growthday.growthday.utils.ShareUrls

@Composable
fun JournalPrivacyDetails() {
    val context = LocalContext.current

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {

        Icon(
            imageVector = Icons.Filled.PrivacyTip,
            contentDescription = stringResource(R.string.privacy),
            modifier = Modifier.height(60.dp).fillMaxWidth(),
        )

        Text(
            text = stringResource(R.string.hundred_percent_private),
            style = typography(textVariant = TextVariant.Heading4),
            modifier = Modifier.padding(vertical = 8.dp),
            color = MaterialTheme.colorScheme.onBackground,
        )

        Text(
            text = stringResource(R.string.privacy_description),
            style = typography(textVariant = TextVariant.Body),
            color = Grey70,
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(vertical = 4.dp)
        )

        ClickableText(
            text = AnnotatedString(stringResource(R.string.privacy_title)),
            style = TextStyle(color = DeepBlue),
            onClick = {
                val openURL = Intent(Intent.ACTION_VIEW)
                openURL.data = Uri.parse(ShareUrls.PRIVACY)
                startActivity(context, openURL, null )
            },
            modifier = Modifier.padding(vertical = 16.dp)

        )

        Spacer(modifier = Modifier.weight(1f))
    }
}



@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun JournalPrivacyButton(
) {
    val isActionSheetPresented = remember { mutableStateOf(false) }
    val modalBottomSheetState = rememberModalBottomSheetState()

    IconButton(onClick = {
        isActionSheetPresented.value = true
    }) {
        Icon(
            imageVector = Icons.Filled.PrivacyTip,
            contentDescription = stringResource(R.string.privacy)
        )
    }

    if (isActionSheetPresented.value) {
        ModalBottomSheet(
            onDismissRequest = {
                isActionSheetPresented.value = false
            },
            sheetState = modalBottomSheetState,
            dragHandle = { BottomSheetDefaults.DragHandle() },
            containerColor = MaterialTheme.colorScheme.background
        ) {
            JournalPrivacyDetails()
        }
    }
}
