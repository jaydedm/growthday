package com.growthday.views

import LocalYouScreenNavController
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.growthday.LocalAuthSession
import com.growthday.R
import com.growthday.models.ImageInput
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.styles.DeepBlue
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun AccountInfoView(avatar: String?, username: String?) {
    val authNavController = LocalAuthNavController.current
    val navigation = LocalYouScreenNavController.current
    val authSession = LocalAuthSession.current

    Column(modifier = Modifier.padding(top = 28.dp)) {

        UserItem(username, avatar) {
            authNavController.navigate(Screen.MyProfile.route)
        }

        AccountInfoItem(
            label = stringResource(R.string.name_label),
            content = username.orEmpty(),
            onClick = {
                navigation.navigate("account_info/name")
            }
        )

        HorizontalDivider(modifier = Modifier.padding(start = 16.dp))

        AccountInfoItem(
            label = stringResource(R.string.name_phone),
            content = authSession.phone.value.orEmpty(),
            onClick = {
                navigation.navigate("account_info/phone")
            }
        )

        HorizontalDivider(
            thickness = 12.dp,
            color = MaterialTheme.colorScheme.surfaceContainerLow,
            modifier = Modifier.padding(bottom = 20.dp)
        )

        Text(
            text = "Account Info",
            style = typography(textVariant = TextVariant.Heading5),
            modifier = Modifier.padding(start = 16.dp)
        )

        AccountInfoItem(
            label = stringResource(R.string.settings_email_label),
            content = authSession.email.value.orEmpty(),
            onClick = {
                navigation.navigate("account_info/email")
            }
        )

        HorizontalDivider(modifier = Modifier.padding(start = 16.dp))

        AccountInfoItem(
            label = stringResource(R.string.settings_billing_label),
            content = "Not implemented yet",
            onClick = {}
        )

        HorizontalDivider(modifier = Modifier.padding(start = 16.dp))

        AccountInfoItem(
            label = stringResource(R.string.settings_timezone_label),
            content = authSession.timezone.value.orEmpty(),
            onClick = {
                navigation.navigate("account_info/timezone")
            }
        )

        HorizontalDivider(modifier = Modifier.padding(start = 16.dp))

        AccountInfoItem(
            label = stringResource(R.string.settings_postal_code_label),
            content = authSession.zipCode.value.orEmpty(),
            onClick = {
                navigation.navigate("account_info/zip_code")
            }
        )

        HorizontalDivider(modifier = Modifier.padding(start = 16.dp))

        AccountInfoItem(
            label = stringResource(R.string.settings_password_label),
            content = stringResource(R.string.settings_password_content),
            onClick = {
                navigation.navigate("account_info/change_password")
            }
        )
    }
}

@Composable
private fun UserItem(
    name: String?,
    avatarUrl: String?,
    onClick: () -> Unit
) {
    val username = name ?: "John Doe"
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp)
            .background(MaterialTheme.colorScheme.surfaceVariant, RoundedCornerShape(8.dp))
            .padding(top = 8.dp, bottom = 8.dp, start = 12.dp, end = 8.dp)
            .clickable { onClick() },
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            ProfileImageComponent(avatarUrl)

            Spacer(modifier = Modifier.width(8.dp))

            Text(
                text = username,
                style = typography(textVariant = TextVariant.Heading5)
            )
        }

        Icon(
            painter = painterResource(id = R.drawable.ic_chevron_forward),
            contentDescription = null,
            modifier = Modifier.size(20.dp),
        )
    }
}

@Composable
private fun ProfileImageComponent(profilePath: String?) {
    val size = 44
    val imageSize = size.dp
    if (!profilePath.isNullOrEmpty()) {
        ImageViewer(
            imageInput = ImageInput(
                height = size,
                width = size,
                url = profilePath
            ),
            height = imageSize,
            width = imageSize,
            enableFullScreen = false,
            cornerRadius = 100.dp,
            withBorder = DeepBlue
        )
    } else {
        Image(
            painter = painterResource(id = R.drawable.avatar_placeholder),
            contentDescription = "avatar placeholder",
            modifier = Modifier.size(imageSize),
            contentScale = ContentScale.Crop
        )
    }
}

@Composable
private fun AccountInfoItem(label: String, content: String, onClick: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(top = 24.dp, bottom = 24.dp, start = 16.dp, end = 24.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text(
                    text = label,
                    style = typography(textVariant = TextVariant.Caption),
                    modifier = Modifier.padding(bottom = 2.dp)
                )

                Text(
                    text = content,
                    style = typography(textVariant = TextVariant.Body),
                    color = MaterialTheme.colorScheme.onBackground,
                )
            }
        }
        Icon(
            painter = painterResource(id = R.drawable.ic_chevron_forward),
            contentDescription = null,
            modifier = Modifier.size(20.dp),
        )
    }
}
