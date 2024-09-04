package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.domain.usecase.UpdateUserProfileUseCase
import com.growthday.models.state.ProfileSettingsState
import com.growthday.services.api.response.Response
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class ProfileSettingsViewModel @Inject constructor(
    private val getUserProfileUseCase: GetUserProfileUseCase,
    private val updateUserProfileUseCase: UpdateUserProfileUseCase,
) : ViewModel() {

    private val userResponse = MutableStateFlow<Response<UserProfile?>>(Response.Loading)
    private val updateNameState = MutableStateFlow<Response<UserProfile>?>(Response.Loading)
    private val userProfile = MutableStateFlow<UserProfile?>(null)

    val state: StateFlow<ProfileSettingsState> =
        combine(userResponse, updateNameState) { response, nameState ->
            when (response) {
                is Response.Success -> {
                    val data = response.data
                    userProfile.value = response.data

                    ProfileSettingsState.Data(
                        username = data?.displayName,
                        avatar = data?.profileImage?.s3Key,
                        hasUpdateName = nameState is Response.Success
                    )
                }

                Response.Loading, Response.Submitting -> ProfileSettingsState.Initial.Loading
                is Response.Error -> ProfileSettingsState.Initial.Error
            }
        }.stateIn(
            viewModelScope,
            SharingStarted.Lazily,
            ProfileSettingsState.Initial.Loading
        )

    fun fetchUserProfile() {
        viewModelScope.launch {
            getUserProfileUseCase.invoke().collect {
                userResponse.value = it
            }
        }
    }

    fun onUpdateName(value: String) {
        viewModelScope.launch {
            val profile = userProfile.value
            val updatedProfile = profile?.copyOfBuilder()
                ?.displayName(value)
                ?.build()

            updatedProfile?.let {
                updateUserProfileUseCase.invoke(it).collect { state ->
                    updateNameState.value = state
                }
            }
        }
    }
}
