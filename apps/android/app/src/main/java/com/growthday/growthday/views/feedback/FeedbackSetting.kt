package com.growthday.growthday.views.feedback
import android.content.Context
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.growthday.growthday.R
import com.growthday.growthday.styles.TextVariant
import com.growthday.growthday.styles.typography

@Composable
fun FeedbackSettingView() {
    val context = LocalContext.current
    val sharedPreferences = context.getSharedPreferences("app_preferences", Context.MODE_PRIVATE)
    var isShakeToFeedbackEnabled by remember {
        mutableStateOf(sharedPreferences.getBoolean("isShakeToFeedbackEnabled", false))
    }

    Column(
        modifier = Modifier.padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = stringResource(R.string.feedback),
                    style = typography(textVariant = TextVariant.Caption),
                )
                Text(
                    text =  stringResource(R.string.shake_to_feedback),
                    style = typography(textVariant = TextVariant.Body),
                    color = MaterialTheme.colorScheme.onBackground,
                )
            }

            Switch(
                checked = isShakeToFeedbackEnabled,
                onCheckedChange = {
                    isShakeToFeedbackEnabled = it
                    sharedPreferences.edit().putBoolean("isShakeToFeedbackEnabled", it).apply()
                },
                modifier = Modifier.align(Alignment.CenterVertically)
            )
        }

        Text(
            text =  stringResource(R.string.shake_to_feedback_description),
            style = typography(textVariant = TextVariant.Caption),
        )
    }
}

@Preview(showBackground = true)
@Composable
fun FeedbackSettingViewPreview() {
    FeedbackSettingView()
}
