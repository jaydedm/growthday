package com.growthday.screens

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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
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
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.TextFieldValue
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.hilt.navigation.compose.hiltViewModel
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.UserProfileImage
import com.growthday.R
import com.growthday.models.ImageInput
import com.growthday.models.MyProfileViewModel
import com.growthday.models.state.EditSettingsBottomSheetType
import com.growthday.models.state.EditSocialMediaBottomSheetType
import com.growthday.models.state.ProfileState
import com.growthday.navigation.LocalAuthNavController
import com.growthday.services.AmplifyImageService
import com.growthday.styles.Neutral300
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Formatters.extractYear
import com.growthday.utils.ProfileImageUpload
import com.growthday.views.CoverViewer
import com.growthday.views.ImageViewer
import kotlinx.coroutines.async
import kotlinx.coroutines.launch

@Composable
fun MyProfileScreen(
    viewModel: MyProfileViewModel = hiltViewModel(),
) {
    val authNavController = LocalAuthNavController.current
    val state by viewModel.state.collectAsState()
    val context = LocalContext.current
    val coroutineScope = rememberCoroutineScope()
    val imageService = remember { AmplifyImageService(context) }

    val isSubmitting = (state as? ProfileState.Data)?.isSubmitting == true
    val editProfileBottomSheetState = (state as? ProfileState.Data)?.editSocialBottomSheetState
    val editSettingsBottomSheetType = (state as? ProfileState.Data)?.editSettingsBottomSheetState
    val avatar = (state as? ProfileState.Data)?.profile?.profileImage
    val cover = (state as? ProfileState.Data)?.profile?.cover
    val uploadImageState = (state as? ProfileState.Data)?.uploadImageState

    when (state) {
        is ProfileState.Data -> {
            val data = state as ProfileState.Data
            Scaffold(
                containerColor = MaterialTheme.colorScheme.background,
                topBar = {
                    ProfileTopBar(
                        profileImagePath = data.profile?.profileImage?.s3Key,
                        displayName = data.profile?.displayName,
                        cover = data.profile?.cover,
                        createdAt = data.profile?.createdAt,
                        navigateBack = authNavController::popBackStack,
                        onOpenSettingsBottomSheet = viewModel::onOpenEditSettingsBottomSheet
                    )
                },
                content = { contentPadding ->
                    Box(modifier = Modifier.padding(contentPadding)) {
                        ProfileContent(
                            bio = data.profile?.bio,
                            instagram = data.profile?.socialMediaLinks?.instagram,
                            linkedin = data.profile?.socialMediaLinks?.linkedin,
                            website = data.profile?.socialMediaLinks?.website,
                            onUpdateBio = viewModel::onUpdateBio,
                            onOpenProfileBottomSheet = viewModel::onOpenEditProfileBottomSheet
                        )
                    }
                }
            )
        }

        ProfileState.Initial.Error -> {
            // todo: show error state
        }

        ProfileState.Initial.Loading -> {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator()
            }
        }
    }

    uploadImageState?.let { type ->
        ProfileImageUpload(
            type,
            onUpload = { image ->
                viewModel.onUploadImage(type, image)
            },
            onCancel = viewModel::onCloseImageUpload
        )
    }

    if (isSubmitting) {
        Dialog(onDismissRequest = {}) {
            CircularProgressIndicator(
                color = MaterialTheme.colorScheme.background
            )
        }
    }

    if (editProfileBottomSheetState?.isOpen == true) {
        EditProfileBottomSheet(
            type = editProfileBottomSheetState.sheetType,
            navigateUp = viewModel::onCloseEditSocialMediaBottomSheet,
            onSave = { link, type -> viewModel.onUpdateSocialLink(link, type) },
            initialValue = when (editProfileBottomSheetState.sheetType) {
                EditSocialMediaBottomSheetType.LINKEDIN -> (state as? ProfileState.Data)?.profile?.socialMediaLinks?.linkedin.orEmpty()
                EditSocialMediaBottomSheetType.INSTAGRAM -> (state as? ProfileState.Data)?.profile?.socialMediaLinks?.instagram.orEmpty()
                EditSocialMediaBottomSheetType.WEBSITE -> (state as? ProfileState.Data)?.profile?.socialMediaLinks?.website.orEmpty()
                EditSocialMediaBottomSheetType.NAME -> (state as? ProfileState.Data)?.profile?.displayName.orEmpty()
                else -> ""
            }
        )
    }

    if (editSettingsBottomSheetType?.isOpen == true) {
        val type = editSettingsBottomSheetType.sheetType
        EditSettingsBottomSheet(
            type = type,
            navigateUp = viewModel::onCloseEditSettingsBottomSheet,
            onSelect = viewModel::onOpenEditSettingsBottomSheet,
            onRemove = {
                val url = when (type) {
                    EditSettingsBottomSheetType.AVATAR -> avatar?.s3Key
                    EditSettingsBottomSheetType.COVER -> cover?.s3Key
                    else -> null
                }
                url?.let {
                    coroutineScope.launch {
                        val deferred = async { imageService.remove(url) }
                        deferred.await()
                        viewModel.onRemoveImage(type)
                    }
                }
            },
            onCreateImage = {
                viewModel.onImageCreated(type)
            }
        )
    }
}

@Composable
private fun ProfileContent(
    bio: String?,
    instagram: String?,
    linkedin: String?,
    website: String?,
    onUpdateBio: (String) -> Unit,
    onOpenProfileBottomSheet: (EditSocialMediaBottomSheetType) -> Unit,
) {
    LazyColumn(modifier = Modifier.padding(vertical = 16.dp)) {
        item {
            BioComponent(
                bio = bio,
                onUpdateBio = onUpdateBio
            )
        }

        item {
            Spacer(modifier = Modifier.height(10.dp))
        }

        item {
            SocialLinksComponent(
                instagram = instagram,
                linkedin = linkedin,
                website = website,
                onOpenBottomSheet = onOpenProfileBottomSheet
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
    onOpenBottomSheet: (EditSocialMediaBottomSheetType) -> Unit,
) {
    EditImageItem(
        iconRes = R.drawable.ic_instagram,
        text = instagram?.replace("https://", "") ?: stringResource(R.string.profile_screen_instagram_placeholder),
        onClick = {
            onOpenBottomSheet(EditSocialMediaBottomSheetType.INSTAGRAM)
        }
    )

    HorizontalDivider(
        thickness = 0.5.dp,
        color = Neutral300,
        modifier = Modifier.padding(start = 16.dp)
    )

    EditImageItem(
        iconRes = R.drawable.ic_linkedin,
        text = linkedin ?: stringResource(R.string.profile_screen_linkedin_placeholder),
        onClick = {
            onOpenBottomSheet(EditSocialMediaBottomSheetType.LINKEDIN)
        }
    )

    HorizontalDivider(
        thickness = 0.5.dp,
        color = Neutral300,
        modifier = Modifier.padding(start = 16.dp)
    )

    EditImageItem(
        iconRes = R.drawable.ic_globe,
        text = website ?: stringResource(R.string.profile_screen_website_placeholder),
        onClick = {
            onOpenBottomSheet(EditSocialMediaBottomSheetType.WEBSITE)
        }
    )
}

@Composable
private fun BioComponent(
    bio: String?,
    onUpdateBio: (String) -> Unit,
) {
    val maxCharacters = 180
    val initialText = remember { mutableStateOf(bio.orEmpty()) }
    val textState = remember { mutableStateOf(TextFieldValue(text = bio.orEmpty())) }
    val focusManager = LocalFocusManager.current
    val keyboardController = LocalSoftwareKeyboardController.current
    val borderColor = MaterialTheme.colorScheme.surfaceVariant
    var backgroundColor by remember { mutableStateOf(borderColor) }
    val focusedBackground = MaterialTheme.colorScheme.background

    Column(modifier = Modifier.padding(horizontal = 16.dp)) {
        Text(
            text = stringResource(R.string.profile_screen_bio_title),
            style = typography(textVariant = TextVariant.Heading5),
        )

        Spacer(modifier = Modifier.height(8.dp))

        OutlinedTextField(
            value = textState.value,
            onValueChange = {
                if (it.text.length <= maxCharacters) {
                    textState.value = it
                }
            },
            placeholder = {
                Text(
                    text = stringResource(R.string.profile_screen_bio_placeholder),
                    style = typography(textVariant = TextVariant.BodySmall),
                    color = MaterialTheme.colorScheme.tertiary
                )
            },
            modifier = Modifier
                .fillMaxWidth()
                .defaultMinSize(minHeight = 144.dp)
                .clip(RoundedCornerShape(8.dp))
                .background(backgroundColor)
                .onFocusChanged { focusState ->
                    if (focusState.isFocused) {
                        backgroundColor = focusedBackground
                    } else {
                        backgroundColor = borderColor
                        if (textState.value.text.isEmpty()) {
                            textState.value = TextFieldValue(initialText.value)
                        }
                    }
                },
            shape = RoundedCornerShape(8.dp),
            keyboardOptions = KeyboardOptions.Default.copy(
                imeAction = ImeAction.Done
            ),
            keyboardActions = KeyboardActions(
                onDone = {
                    if (textState.value.text != initialText.value) {
                        onUpdateBio(textState.value.text)
                        initialText.value = textState.value.text
                    }
                    focusManager.clearFocus()
                    backgroundColor = borderColor
                    keyboardController?.hide()
                }
            ),
            colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = borderColor,
                unfocusedBorderColor = borderColor,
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
private fun ProfileTopBar(
    profileImagePath: String?,
    displayName: String?,
    cover: UserProfileImage?,
    createdAt: Temporal.DateTime?,
    navigateBack: () -> Unit,
    onOpenSettingsBottomSheet: (EditSettingsBottomSheetType) -> Unit,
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
                Spacer(modifier = Modifier.weight(1f))
                IconButton(
                    onClick = {
                        onOpenSettingsBottomSheet(EditSettingsBottomSheetType.SETTINGS)
                    },
                ) {
                    Icon(
                        modifier = Modifier.size(40.dp),
                        painter = painterResource(id = R.drawable.ic_settings),
                        tint = Color.Unspecified,
                        contentDescription = "edit options button"
                    )
                }
                Spacer(modifier = Modifier.width(8.dp))
                IconButton(
                    onClick = {
                        onOpenSettingsBottomSheet(EditSettingsBottomSheetType.COVER)
                    },
                ) {
                    Icon(
                        modifier = Modifier.size(40.dp),
                        painter = painterResource(id = R.drawable.ic_edit),
                        tint = Color.Unspecified,
                        contentDescription = "edit cover button"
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
            Box(
                modifier = Modifier.size(100.dp)
            ) {
                ProfileImageComponent(profileImagePath)
                IconButton(
                    modifier = Modifier.align(Alignment.BottomEnd),
                    onClick = {
                        onOpenSettingsBottomSheet(EditSettingsBottomSheetType.AVATAR)
                    },
                ) {
                    Icon(
                        painter = painterResource(id = R.drawable.ic_cam),
                        contentDescription = "camera icon",
                        modifier = Modifier
                            .size(36.dp)
                            .padding(4.dp),
                        tint = Color.Unspecified
                    )
                }
            }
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
