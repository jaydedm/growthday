package com.growthday.models

import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.core.model.PaginationToken
import com.amplifyframework.datastore.generated.model.CdnImage
import com.amplifyframework.datastore.generated.model.CourseCertificate
import com.amplifyframework.datastore.generated.model.SocialMediaLinks
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.domain.usecase.UpdateUserProfileUseCase
import com.growthday.extensions.loadCertificates
import com.growthday.models.state.EditSettingsBottomSheetState
import com.growthday.models.state.EditSettingsBottomSheetType
import com.growthday.models.state.EditSocialBottomSheetState
import com.growthday.models.state.EditSocialMediaBottomSheetType
import com.growthday.models.state.ProfileState
import com.growthday.services.api.requests.removeCdnImage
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

const val INSTAGRAM_BASE_URL = "http://instagram.com/"
const val LINKEDIN_BASE_URL = "http://linkedin.com/in/"

@HiltViewModel
class MyProfileViewModel @Inject constructor(
    private val getUserProfileUseCase: GetUserProfileUseCase,
    private val updateUserProfileUseCase: UpdateUserProfileUseCase,
) : ViewModel() {
    private val certificatesNextToken = MutableStateFlow<PaginationToken?>(null)
    private val certificates = MutableStateFlow<List<CourseCertificate>>(emptyList())
    private val userResponse = MutableStateFlow<Response<UserProfile?>>(Response.Loading)
    private val userProfile = MutableStateFlow<UserProfile?>(null)
    private val editSocialBottomSheetState = MutableStateFlow(EditSocialBottomSheetState())
    private val editSettingsBottomSheetState = MutableStateFlow(EditSettingsBottomSheetState())
    private val onUploadImageState = MutableStateFlow<EditSettingsBottomSheetType?>(null)
    val loadingState = MutableStateFlow(false)

    init {
        viewModelScope.launch {
            fetchUserProfile()
            fetchCertificates()
        }
    }

    private suspend fun fetchUserProfile() {
        getUserProfileUseCase.invoke().collect { state ->
            userResponse.value = state
        }
    }

    val state: StateFlow<ProfileState> = combine(
        userResponse,
        editSocialBottomSheetState,
        editSettingsBottomSheetState,
        onUploadImageState,
        certificates
    ) { response, editSocialSheetState, editSettingsSheetState, uploadImageState, certs ->
        when (response) {
            is Response.Success -> {
                loadingState.value = false
                userProfile.value = response.data
                ProfileState.Data(
                    profile = response.data,
                    editSocialBottomSheetState = editSocialSheetState,
                    editSettingsBottomSheetState = editSettingsSheetState,
                    uploadImageState = uploadImageState,
                    certificates = certs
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

    private fun fetchCertificates(nextToken: PaginationToken? = null) {
        val data = state.value
        if (data is ProfileState.Data) {
            data.profile?.let { profile ->
                viewModelScope.launch {
                    val (certs, nextToken) = profile.loadCertificates(nextToken)
                    certificatesNextToken.update { nextToken }
                    certificates.update { it + certs }
                }
            }
        }
    }

    fun loadMoreCertificates() {
        certificatesNextToken.value?.let {
            fetchCertificates(it)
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
                        .website(getValidSocialUrlString(value, true))
                        .build()
                } else {
                    it.copyOfBuilder()
                        .website(getValidSocialUrlString(value, true))
                        .build()
                }

                val updatedProfile = profile.copyOfBuilder()
                    .socialMediaLinks(socialMediaLinks)
                    .build()

                updateUserProfileUseCase.invoke(updatedProfile)
                    .collect { state ->
                        when (state) {
                            is Response.Success -> {
                                userResponse.value = state
                            }

                            is Response.Error -> {
                                Log.e(
                                    "UpdateProfile",
                                    "Error updating profile: ${state.exception.message}"
                                )
                            }

                            Response.Loading -> {}
                        }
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
                        .linkedin(getValidSocialUrlString(value, false))
                        .build()
                } else {
                    it.copyOfBuilder()
                        .linkedin(getValidSocialUrlString(value, false))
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
                        .instagram(getValidSocialUrlString(valueReplaced, false))
                        .build()
                } else {
                    it.copyOfBuilder()
                        .instagram(getValidSocialUrlString(valueReplaced, false))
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

    fun onRemoveImage(type: EditSettingsBottomSheetType, cdnId: String) {
        when (type) {
            EditSettingsBottomSheetType.AVATAR -> onRemoveAvatarImage(cdnId)
            EditSettingsBottomSheetType.COVER -> onRemoveCoverImage(cdnId)
            else -> {}
        }
    }

    private fun onRemoveCoverImage(cdnId: String) {
        viewModelScope.launch {
            removeCdnImage(cdnId)?.let {
                val profile = userProfile.value
                val updatedProfile = profile?.copyOfBuilder()?.cover(null)?.build()

                updatedProfile?.let {
                    updateUserProfileUseCase.invoke(it).collect { state ->
                        userResponse.value = state
                    }
                }
            }
        }
    }

    private fun onRemoveAvatarImage(cdnId: String) {
        viewModelScope.launch {
            removeCdnImage(cdnId)?.let {
                val profile = userProfile.value
                val updatedProfile = profile?.copyOfBuilder()?.profileImage(null)?.build()

                updatedProfile?.let {
                    updateUserProfileUseCase.invoke(it).collect { state ->
                        userResponse.value = state
                    }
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
                    CdnImage.builder()
                        .url(image.url)
                        .cdnId(image.cdnId)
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
                    CdnImage.builder()
                        .url(image.url)
                        .cdnId(image.cdnId)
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

    private fun getValidSocialUrlString(input: String, isWeb: Boolean): String {
        return if (input.isNotEmpty() && isWeb) {
            "https://$input"
        } else {
            input
        }
    }

    fun setLoadingState() {
        loadingState.value = true
    }
}
