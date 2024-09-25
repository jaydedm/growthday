package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.datastore.generated.model.SocialMediaLinks
import com.amplifyframework.datastore.generated.model.UserProfile
import com.amplifyframework.datastore.generated.model.UserProfileImage
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.domain.usecase.UpdateUserProfileUseCase
import com.growthday.models.state.EditSettingsBottomSheetState
import com.growthday.models.state.EditSettingsBottomSheetType
import com.growthday.models.state.EditSocialBottomSheetState
import com.growthday.models.state.EditSocialMediaBottomSheetType
import com.growthday.models.state.ProfileState
import com.growthday.services.api.response.Response
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject

const val INSTAGRAM_BASE_URL = "instagram.com/"
const val LINKEDIN_BASE_URL = "linkedin.com/in/"

@HiltViewModel
class MyProfileViewModel @Inject constructor(
    private val getUserProfileUseCase: GetUserProfileUseCase,
    private val updateUserProfileUseCase: UpdateUserProfileUseCase,
) : ViewModel() {

    private val userResponse = MutableStateFlow<Response<UserProfile?>>(Response.Loading)
    private val userProfile = MutableStateFlow<UserProfile?>(null)
    private val editSocialBottomSheetState = MutableStateFlow(EditSocialBottomSheetState())
    private val editSettingsBottomSheetState = MutableStateFlow(EditSettingsBottomSheetState())
    private val onUploadImageState = MutableStateFlow<EditSettingsBottomSheetType?>(null)
    val loadingState = MutableStateFlow(false)

    init {
        fetchUserProfile()
    }

    private fun fetchUserProfile() {
        viewModelScope.launch {
            getUserProfileUseCase.invoke().collect { state ->
                userResponse.value = state
            }
        }
    }

    val state: StateFlow<ProfileState> = combine(
        userResponse,
        editSocialBottomSheetState,
        editSettingsBottomSheetState,
        onUploadImageState
    ) { response, editSocialSheetState, editSettingsSheetState, uploadImageState ->
        when (response) {
            is Response.Success -> {
                loadingState.value = false
                userProfile.value = response.data
                ProfileState.Data(
                    profile = response.data,
                    editSocialBottomSheetState = editSocialSheetState,
                    editSettingsBottomSheetState = editSettingsSheetState,
                    uploadImageState = uploadImageState
                )
            }

            Response.Loading -> ProfileState.Initial.Loading
            is Response.Error -> ProfileState.Initial.Error
        }
    }.stateIn(
        viewModelScope,
        SharingStarted.Lazily,
        ProfileState.Initial.Loading
    )

    fun onUpdateBio(bio: String) {
        viewModelScope.launch {
            setLoadingState()
            val updatedProfile = userProfile.value?.copyOfBuilder()
                ?.bio(bio)
                ?.build()

            updatedProfile?.let {
                updateUserProfileUseCase.invoke(it).collect { state ->
                    userResponse.value = state
                }
            }
        }
    }

    fun onOpenEditProfileBottomSheet(sheetType: EditSocialMediaBottomSheetType) {
        editSocialBottomSheetState.update {
            it.copy(isOpen = true, sheetType = sheetType)
        }
    }

    fun onCloseEditSocialMediaBottomSheet() {
        editSocialBottomSheetState.update {
            it.copy(isOpen = false, sheetType = EditSocialMediaBottomSheetType.NONE)
        }
    }

    fun onOpenEditSettingsBottomSheet(sheetType: EditSettingsBottomSheetType) {
        when (sheetType) {
            EditSettingsBottomSheetType.NAME -> {
                onCloseEditSettingsBottomSheet()
                onOpenEditProfileBottomSheet(EditSocialMediaBottomSheetType.NAME)
            }

            else -> {
                editSettingsBottomSheetState.update {
                    it.copy(isOpen = true, sheetType = sheetType)
                }
            }
        }
    }

    fun onCloseEditSettingsBottomSheet() {
        editSettingsBottomSheetState.update {
            it.copy(isOpen = false, sheetType = EditSettingsBottomSheetType.NONE)
        }
    }

    fun onUpdateSocialLink(value: String, type: EditSocialMediaBottomSheetType) {
        when (type) {
            EditSocialMediaBottomSheetType.INSTAGRAM -> onUpdateInstagram(value)
            EditSocialMediaBottomSheetType.LINKEDIN -> onUpdateLinkedin(value)
            EditSocialMediaBottomSheetType.WEBSITE -> onUpdateWebsite(value)
            EditSocialMediaBottomSheetType.NAME -> onUpdateName(value)
            else -> {}
        }
        onCloseEditSocialMediaBottomSheet()
    }


    private fun onUpdateName(value: String) {
        viewModelScope.launch {
            setLoadingState()
            val profile = userProfile.value
            val updatedProfile = profile?.copyOfBuilder()
                ?.displayName(value)
                ?.build()

            updatedProfile?.let {
                updateUserProfileUseCase.invoke(it).collect { state ->
                    userResponse.value = state
                }
            }
        }
    }

    private fun onUpdateWebsite(value: String) {
        viewModelScope.launch {
            val profile = userProfile.value ?: return@launch
            setLoadingState()

            profile.socialMediaLinks.let {
                val socialMediaLinks = if (it == null) {
                    SocialMediaLinks.builder()
                        .website(getValidSocialUrlString(value))
                        .build()
                } else {
                    it.copyOfBuilder()
                        .website(getValidSocialUrlString(value))
                        .build()
                }

                val updatedProfile = profile.copyOfBuilder()
                    .socialMediaLinks(socialMediaLinks)
                    .build()

                updateUserProfileUseCase.invoke(updatedProfile).collect { state ->
                    userResponse.value = state
                }
            }
        }
    }

    private fun onUpdateLinkedin(value: String) {
        viewModelScope.launch {
            val profile = userProfile.value ?: return@launch
            setLoadingState()

            profile.socialMediaLinks.let {
                val socialMediaLinks = if (it == null) {
                    SocialMediaLinks.builder()
                        .linkedin(getValidSocialUrlString(value, LINKEDIN_BASE_URL))
                        .build()
                } else {
                    it.copyOfBuilder()
                        .linkedin(getValidSocialUrlString(value, LINKEDIN_BASE_URL))
                        .build()
                }

                val updatedProfile = profile.copyOfBuilder()
                    .socialMediaLinks(socialMediaLinks)
                    .build()

                updateUserProfileUseCase.invoke(updatedProfile).collect { state ->
                    userResponse.value = state
                }
            }
        }
    }

    private fun onUpdateInstagram(value: String) {
        viewModelScope.launch {
            val profile = userProfile.value ?: return@launch
            val valueReplaced = value.replace("@", "")
            setLoadingState()

            profile.socialMediaLinks.let {
                val socialMediaLinks = if (it == null) {
                    SocialMediaLinks.builder()
                        .instagram(getValidSocialUrlString(valueReplaced, INSTAGRAM_BASE_URL))
                        .build()
                } else {
                    it.copyOfBuilder()
                        .instagram(getValidSocialUrlString(valueReplaced, INSTAGRAM_BASE_URL))
                        .build()
                }

                val updatedProfile = profile.copyOfBuilder()
                    .socialMediaLinks(socialMediaLinks)
                    .build()

                updateUserProfileUseCase.invoke(updatedProfile).collect { state ->
                    userResponse.value = state
                }
            }
        }
    }

    fun onRemoveImage(type: EditSettingsBottomSheetType) {
        when (type) {
            EditSettingsBottomSheetType.AVATAR -> onRemoveAvatarImage()
            EditSettingsBottomSheetType.COVER -> onRemoveCoverImage()
            else -> {}
        }
    }

    private fun onRemoveCoverImage() {
        viewModelScope.launch {
            val profile = userProfile.value
            val updatedProfile = profile?.copyOfBuilder()
                ?.cover(UserProfileImage.builder().s3Key("").build())
                ?.build()

            updatedProfile?.let {
                updateUserProfileUseCase.invoke(it).collect { state ->
                    userResponse.value = state
                }
            }
        }
    }

    private fun onRemoveAvatarImage() {
        viewModelScope.launch {
            val profile = userProfile.value
            val updatedProfile = profile?.copyOfBuilder()
                ?.profileImage(UserProfileImage.builder().s3Key("").build())
                ?.build()

            updatedProfile?.let {
                updateUserProfileUseCase.invoke(it).collect { state ->
                    userResponse.value = state
                }
            }
        }
    }

    fun onImageCreated(type: EditSettingsBottomSheetType) {
        onUploadImageState.update { type }
    }

    fun onUploadImage(type: EditSettingsBottomSheetType, image: ImageInput) {
        onCloseImageUpload()
        when (type) {
            EditSettingsBottomSheetType.AVATAR -> onUploadAvatarImage(image)
            EditSettingsBottomSheetType.COVER -> onUploadCoverImage(image)
            else -> {}
        }
    }

    fun onCloseImageUpload() {
        onUploadImageState.update { null }
    }

    private fun onUploadCoverImage(image: ImageInput) {
        viewModelScope.launch {
            val profile = userProfile.value
            val updatedProfile = profile?.copyOfBuilder()
                ?.cover(
                    UserProfileImage.builder()
                        .s3Key(image.url)
                        .width(image.width)
                        .height(image.height)
                        .build()
                )?.build()

            updatedProfile?.let {
                updateUserProfileUseCase.invoke(it).collect { state ->
                    userResponse.value = state
                }
            }
        }
    }

    private fun onUploadAvatarImage(image: ImageInput) {
        viewModelScope.launch {
            val profile = userProfile.value
            val updatedProfile = profile?.copyOfBuilder()
                ?.profileImage(
                    UserProfileImage.builder()
                        .s3Key(image.url)
                        .width(image.width)
                        .height(image.height)
                        .build()
                )?.build()

            updatedProfile?.let {
                updateUserProfileUseCase.invoke(it).collect { state ->
                    userResponse.value = state
                }
            }
        }
    }

    private fun getValidSocialUrlString(input: String, baseUrl: String? = null): String {
        return if (!input.startsWith("https://")) {
            baseUrl?.let {
                "https://$it$input"
            } ?: run {
                "https://$input"
            }
        } else {
            input
        }
    }

    fun setLoadingState() {
        loadingState.value = true
    }
}
