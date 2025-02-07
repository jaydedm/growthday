package com.growthday.views

import android.content.Intent
import android.net.Uri
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonType

@Composable
fun AppUpdateBottomSheet() {
    BackHandler(enabled = true) {
        // no-op - block physical back button
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(color = Color(0xFFFEE9D8)),
        contentAlignment = Alignment.TopCenter
    ) {
        BackgroundImage()
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(20.dp),
            modifier = Modifier
                .padding(16.dp)
                .align(Alignment.Center)
        ) {
            Logo()
            TextContent()
            UpdateButton()
        }
    }
}

@Composable
private fun BackgroundImage() {
    Image(
        painter = painterResource(id = R.drawable.app_update_background),
        contentDescription = null,
        contentScale = ContentScale.FillWidth,
        modifier = Modifier.fillMaxWidth()
    )
}

@Composable
private fun Logo() {
    Image(
        painter = painterResource(id = R.drawable.logo_2),
        modifier = Modifier.size(180.dp),
        contentDescription = null,
    )
}

@Composable
private fun TextContent() {
    val color = Color.Black
    Text(
        text = stringResource(R.string.force_app_update_heading),
        style = typography(TextVariant.Heading2),
        color = color,
    )
    Text(
        text = stringResource(R.string.force_app_update_subheading),
        style = typography(TextVariant.Heading5),
        textAlign = TextAlign.Center,
        color = color,
    )
    Row(
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            text = "🔹",
            style = typography(TextVariant.Heading1),
        )
        Text(
            text = stringResource(R.string.force_app_update_details),
            style = typography(TextVariant.Heading5),
            color = color
        )
    }
}

@Composable
private fun UpdateButton() {
    val context = LocalContext.current
    Button(
        modifier = Modifier.width(300.dp),
        onClick = {
            val intent = Intent(Intent.ACTION_VIEW).apply {
                data = Uri.parse("market://details?id=${context.packageName}")
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
        },
        type = ButtonType.Primary
    ) {
        Text(
            text = stringResource(R.string.update_now),
            style = typography(TextVariant.SubHeading1),
            color = Color.White
        )
    }
}
