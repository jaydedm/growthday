package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.domain.usecase.GetPublicProfileUseCase
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.domain.usecase.UpdateUserProfileUseCase
import com.growthday.models.state.PrivacyProfileState
import com.growthday.models.state.PublicProfileState
import com.growthday.services.api.response.Response
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class PrivacyEditNameViewModel @Inject constructor(
    private val getUserProfileUseCase: GetUserProfileUseCase,
    private val updateUserProfileUseCase: UpdateUserProfileUseCase
) : ViewModel() {

    private val userResponse = MutableStateFlow<Response<UserProfile?>>(Response.Loading)
    private val userProfile = MutableStateFlow<UserProfile?>(null)
    val isUpdateComplete = MutableStateFlow(false)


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

    val state: StateFlow<PrivacyProfileState> = userResponse.map { response ->
        when (response) {
            is Response.Success -> {
                userProfile.value = response.data

                PrivacyProfileState.Data(
                    profile = response.data
                )
            }

            Response.Loading, Response.Submitting -> PrivacyProfileState.Initial.Loading
            is Response.Error -> PrivacyProfileState.Initial.Error
        }
    }.stateIn(
        viewModelScope,
        SharingStarted.Lazily,
        PrivacyProfileState.Initial.Loading
    )

    fun save(value: String) {
        viewModelScope.launch {
            val profile = userProfile.value
            val updatedProfile = profile?.copyOfBuilder()
                ?.displayName(value)
                ?.build()

            updatedProfile?.let {
                updateUserProfileUseCase.invoke(it).collect { state ->
                    userResponse.value = state
                    isUpdateComplete.value = true
                }
            }
        }
    }
}
