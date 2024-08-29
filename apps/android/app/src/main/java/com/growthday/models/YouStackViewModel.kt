package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.models.state.YouStackState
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
class YouStackViewModel @Inject constructor(
    private val getUserProfileUseCase: GetUserProfileUseCase,
) : ViewModel() {

    private val userResponse = MutableStateFlow<Response<UserProfile?>>(Response.Loading)

    val state: StateFlow<YouStackState> = userResponse.map { response ->
        when (response) {
            is Response.Success -> {
                val data = response.data
                YouStackState.Data(
                    data?.displayName,
                    data?.profileImage?.s3Key
                )
            }

            Response.Loading, Response.Submitting -> YouStackState.Initial.Loading
            is Response.Error -> YouStackState.Initial.Error
        }
    }.stateIn(
        viewModelScope,
        SharingStarted.Lazily,
        YouStackState.Initial.Loading
    )

    fun fetchUserProfile() {
        viewModelScope.launch {
            getUserProfileUseCase.invoke().collect {
                userResponse.value = it
            }
        }
    }
}
