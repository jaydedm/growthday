package com.growthday.views.journal

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat.startActivity
import coil.size.Dimension
import com.growthday.R
import com.growthday.styles.DayBreak
import com.growthday.styles.DeepBlue
import com.growthday.styles.Grey70
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.ShareUrls

@Composable
fun JournalPrivacyDetails() {
    val context = LocalContext.current

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(bottom = 16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {

        Icon(
            painter = painterResource(R.drawable.journal_privacy),
            contentDescription = stringResource(R.string.privacy),
            modifier = Modifier.size(140.dp),
            tint = Color.Unspecified
        )

        Text(
            text = stringResource(R.string.hundred_percent_private),
            style = typography(textVariant = TextVariant.Heading4),
            modifier = Modifier.padding(vertical = 8.dp),
            color = MaterialTheme.colorScheme.onBackground,
        )

        Text(
            text = stringResource(R.string.privacy_description),
            style = typography(textVariant = TextVariant.BodySmall),
            color = Grey70,
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(8.dp)
        )

        ClickableText(
            text = AnnotatedString(stringResource(R.string.privacy_title)),
            style = TextStyle(color = DayBreak),
            onClick = {
                val openURL = Intent(Intent.ACTION_VIEW)
                openURL.data = Uri.parse(ShareUrls.PRIVACY)
                startActivity(context, openURL, null)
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

    IconButton(
        onClick = {
            isActionSheetPresented.value = true
        }
    ) {
        Icon(
            painter = painterResource(R.drawable.ic_privacy),
            contentDescription = stringResource(R.string.privacy),
            tint = DayBreak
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
