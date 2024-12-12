package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.datastore.generated.model.UserAttributes
import com.amplifyframework.datastore.generated.model.UserAttributesSurveyCustCategory
import com.amplifyframework.datastore.generated.model.UserProfile
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.domain.usecase.CreateUserProfileUseCase
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.domain.usecase.UpdateUserProfileUseCase
import com.growthday.services.RevenueCatService
import com.growthday.services.api.response.Response
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class OnboardingViewModel @Inject constructor(
    private val getUserProfileUseCase: GetUserProfileUseCase,
    private val updateUserProfileUseCase: UpdateUserProfileUseCase,
    private val createUserProfileUseCase: CreateUserProfileUseCase,
) : ViewModel() {

    private val _userProfile = MutableStateFlow<UserProfile?>(null)
    val userProfile: StateFlow<UserProfile?> = _userProfile.asStateFlow()

    private val _loading = MutableStateFlow(false)
    val loading: StateFlow<Boolean> = _loading.asStateFlow()

    private val intentsList = mutableListOf<String>()

    init {
        viewModelScope.launch {
            _loading.value = true
            getUserProfileUseCase.invoke().collect { res ->
                if (res is Response.Success) {
                    updateProfile(res, {})
                } else {
                    val owner = Amplify.Auth.getCurrentUser().userId
                    val profile = UserProfile.builder()
                        .owner(owner)
                        .publicProfileId(owner)
                        .build()
                    createUserProfileUseCase.invoke(profile).collect {
                        updateProfile(it, {})
                    }
                }
            }
        }
    }

    private fun updateUserProfile(profile: UserProfile, onUpdated: () -> Unit) {
        viewModelScope.launch {
            _loading.value = true
            updateUserProfileUseCase.invoke(profile).collect {
                updateProfile(response = it, updated = onUpdated)
            }
        }
    }

    private fun updateProfile(response: Response<UserProfile>, updated: () -> Unit) {
        if (response is Response.Success) {
            _loading.value = false
            _userProfile.value = response.data
        }
        updated()
    }

    fun updateIntents(intents: List<String>, onUpdated: () -> Unit) {
        val profile = userProfile.value
        intentsList.addAll(intents)

        val userAttributes = UserAttributes.builder()
            .intents(intents)
            .build()

        val updatedProfile = profile?.copyOfBuilder()
            ?.attributes(userAttributes)
            ?.build()

        updatedProfile?.let {

            updateUserProfile(profile = it) {
                val intentMap = intents.associate { intent ->
                    "intent_${intent.lowercase()}" to "true"
                }

                RevenueCatService.setAttributes(intentMap)
                onUpdated()
            }
        } ?: run {
            onUpdated()
        }
    }

    fun updateInterests(
        interests: List<String>,
        role: UserAttributesSurveyCustCategory,
        onUpdated: () -> Unit,
    ) {
        val profile = userProfile.value
        val userAttributes = UserAttributes.builder()
            .intents(intentsList)
            .surveyInterests(interests)
            .surveyCustCategory(role)
            .build()

        val updatedProfile = profile?.copyOfBuilder()
            ?.attributes(userAttributes)
            ?.build()

        updatedProfile?.let {
            updateUserProfile(profile = it) { onUpdated() }
        } ?: kotlin.run {
            onUpdated()
        }
    }

    fun showLoading() {
        _loading.value = true
    }
}
