package com.growthday.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.UserProfileImage
import com.growthday.R
import com.growthday.models.ImageInput
import com.growthday.models.PublicProfileViewModel
import com.growthday.models.state.PublicProfileState
import com.growthday.navigation.LocalAuthNavController
import com.growthday.styles.Neutral100
import com.growthday.styles.Neutral300
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Formatters.extractYear
import com.growthday.views.CoverViewer
import com.growthday.views.ImageViewer

@Composable
fun PublicProfileScreen(
    owner: String,
    viewModel: PublicProfileViewModel = hiltViewModel(),
) {
    val authNavController = LocalAuthNavController.current
    val state by viewModel.state.collectAsState()
    val context = LocalContext.current

    LaunchedEffect(Unit) {
        viewModel.fetchPublicProfile(owner)
    }

    when (state) {
        is PublicProfileState.Data -> {
            val data = state as PublicProfileState.Data
            Scaffold(
                containerColor = MaterialTheme.colorScheme.background,
                topBar = {
                    PublicProfileTopBar(
                        profileImagePath = data.profile?.profileImage?.s3Key,
                        displayName = data.profile?.displayName,
                        cover = data.profile?.cover,
                        createdAt = data.profile?.createdAt,
                        navigateBack = authNavController::popBackStack
                    )
                },
                content = { contentPadding ->
                    Box(modifier = Modifier.padding(contentPadding)) {
                        PublicProfileContent(
                            bio = data.profile?.bio,
                            instagram = data.profile?.socialMediaLinks?.instagram,
                            linkedin = data.profile?.socialMediaLinks?.linkedin,
                            website = data.profile?.socialMediaLinks?.website,
                            onNavigateToUrl = {
                                val intent = Intent(Intent.ACTION_VIEW, Uri.parse(it))
                                context.startActivity(intent)
                            }
                        )
                    }
                }
            )
        }

        PublicProfileState.Initial.Error -> {
            // todo: show error state
        }

        PublicProfileState.Initial.Loading -> {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator()
            }
        }
    }
}

@Composable
private fun PublicProfileContent(
    bio: String?,
    instagram: String?,
    linkedin: String?,
    website: String?,
    onNavigateToUrl: (String) -> Unit,
) {
    LazyColumn(modifier = Modifier.padding(vertical = 16.dp)) {
        item {
            BioComponent(bio = bio)
        }

        item {
            Spacer(modifier = Modifier.height(10.dp))
        }

        item {
            SocialLinksComponent(
                instagram = instagram,
                linkedin = linkedin,
                website = website,
                onNavigateToUrl = onNavigateToUrl
            )
        }

        item {
            Spacer(modifier = Modifier.height(70.dp))
        }

        item {
            HorizontalDivider(
                thickness = 10.dp,
                modifier = Modifier.fillMaxWidth(),
                color = MaterialTheme.colorScheme.surfaceContainerLow
            )
        }

        item {
            Spacer(modifier = Modifier.height(28.dp))
        }

        item {
            PostsComponent()
        }
    }
}

@Composable
private fun PostsComponent() {
    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Text(
            text = stringResource(R.string.profile_screen_posts_title),
            style = typography(textVariant = TextVariant.Heading3),
        )

        Spacer(modifier = Modifier.height(40.dp))

        Image(
            painter = painterResource(id = R.drawable.ic_no_posts),
            contentDescription = "no posts image",
            modifier = Modifier.size(214.dp)
        )

        Spacer(modifier = Modifier.height(24.dp))

        Text(
            text = stringResource(R.string.profile_screen_posts_empty_message),
            style = typography(textVariant = TextVariant.BodySmall),
            color = MaterialTheme.colorScheme.tertiary
        )
    }
}

@Composable
private fun SocialLinksComponent(
    instagram: String?,
    linkedin: String?,
    website: String?,
    onNavigateToUrl: (String) -> Unit,
) {
    instagram?.let {
        EditImageItem(
            iconRes = R.drawable.ic_instagram,
            text = it,
            onClick = {
                onNavigateToUrl(it)
            }
        )

        HorizontalDivider(
            thickness = 0.5.dp,
            color = Neutral300,
            modifier = Modifier.padding(start = 16.dp)
        )
    }

    linkedin?.let {
        EditImageItem(
            iconRes = R.drawable.ic_linkedin,
            text = it,
            onClick = {
                onNavigateToUrl(it)
            }
        )

        HorizontalDivider(
            thickness = 0.5.dp,
            color = Neutral300,
            modifier = Modifier.padding(start = 16.dp)
        )
    }

    website?.let {
        EditImageItem(
            iconRes = R.drawable.ic_globe,
            text = it,
            onClick = {
                onNavigateToUrl(it)
            }
        )
    }
}

@Composable
private fun BioComponent(bio: String?) {
    Column(modifier = Modifier.padding(horizontal = 16.dp)) {
        Text(
            text = stringResource(R.string.profile_screen_bio_title),
            style = typography(textVariant = TextVariant.Heading5),
        )

        Spacer(modifier = Modifier.height(8.dp))

        OutlinedTextField(
            value = bio.orEmpty(),
            enabled = false,
            onValueChange = {},
            modifier = Modifier
                .fillMaxWidth()
                .defaultMinSize(minHeight = 144.dp)
                .clip(RoundedCornerShape(8.dp))
                .background(MaterialTheme.colorScheme.surfaceVariant),
            shape = RoundedCornerShape(8.dp),
            colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = Neutral100,
                unfocusedBorderColor = Neutral100,
            )
        )
    }
}

@Composable
private fun EditImageItem(
    iconRes: Int,
    text: String,
    onClick: () -> Unit,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(16.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                painter = painterResource(id = iconRes),
                contentDescription = null,
                modifier = Modifier.size(20.dp),
                tint = MaterialTheme.colorScheme.surfaceDim
            )
            Text(
                text = text,
                style = typography(textVariant = TextVariant.Heading6),
                modifier = Modifier.padding(start = 12.dp),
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
private fun PublicProfileTopBar(
    profileImagePath: String?,
    displayName: String?,
    cover: UserProfileImage?,
    createdAt: Temporal.DateTime?,
    navigateBack: () -> Unit,
) {
    val name = displayName ?: "John Doe"
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .size(270.dp)
    ) {
        CoverComponent(cover)
        Column(modifier = Modifier.statusBarsPadding()) {
            Row(modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp)) {
                IconButton(
                    onClick = navigateBack,
                ) {
                    Icon(
                        modifier = Modifier.size(40.dp),
                        painter = painterResource(id = R.drawable.ic_arrow_back),
                        tint = Color.Unspecified,
                        contentDescription = "back button"
                    )
                }
            }
        }
        Row(
            verticalAlignment = Alignment.Bottom,
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 20.dp)
        ) {
            ProfileImageComponent(profileImagePath)
            Column(modifier = Modifier.padding(start = 8.dp, bottom = 12.dp)) {
                Text(
                    text = name,
                    style = typography(textVariant = TextVariant.Heading5),
                )
                createdAt?.let {
                    Text(
                        text = "Striving since ${it.extractYear()}",
                        style = typography(textVariant = TextVariant.BodySmall),
                        color = MaterialTheme.colorScheme.tertiary
                    )
                }
            }
        }
    }
}

@Composable
private fun ProfileImageComponent(profilePath: String?) {
    val size = 100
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
            withBorder = Color.White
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
private fun CoverComponent(cover: UserProfileImage?) {
    if (!cover?.s3Key.isNullOrEmpty()) {
        CoverViewer(
            imageInput = ImageInput(
                height = cover?.height,
                width = cover?.width,
                url = cover?.s3Key.orEmpty()
            )
        )
    } else {
        Image(
            modifier = Modifier
                .fillMaxWidth()
                .size(200.dp),
            contentScale = ContentScale.Crop,
            painter = painterResource(id = R.drawable.cover_placeholder),
            contentDescription = "cover image"
        )
    }
}
