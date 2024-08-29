package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.domain.usecase.GetPublicProfileUseCase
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
class PublicProfileViewModel @Inject constructor(
    private val getPublicProfileUseCase: GetPublicProfileUseCase,
) : ViewModel() {

    private val userResponse = MutableStateFlow<Response<UserProfile?>>(Response.Loading)

    val state: StateFlow<PublicProfileState> = userResponse.map { response ->
        when (response) {
            is Response.Success -> {
                PublicProfileState.Data(
                    profile = response.data
                )
            }

            Response.Loading, Response.Submitting -> PublicProfileState.Initial.Loading
            is Response.Error -> PublicProfileState.Initial.Error
        }
    }.stateIn(
        viewModelScope,
        SharingStarted.Lazily,
        PublicProfileState.Initial.Loading
    )

    fun fetchPublicProfile(owner: String) {
        viewModelScope.launch {
            getPublicProfileUseCase.invoke(owner).collect { state ->
                userResponse.value = state
            }
        }
    }
}
