package com.growthday.models

import androidx.lifecycle.viewModelScope
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.models.state.CommentState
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
class ChpcCommentViewModel @Inject constructor(
    private val getUserProfileUseCase: GetUserProfileUseCase,
) : BaseCommentsViewModel() {

    private val selfPublicProfileId = MutableStateFlow<String>("")
    private val profileAvatar = MutableStateFlow<String>("")

    val state: StateFlow<CommentState> = combine(
        selfPublicProfileId,
        profileAvatar
    ) { profileId, avatar ->
        CommentState.Data(
            selfPublicProfileId = profileId,
            profileAvatar = avatar
        )
    }.stateIn(
        viewModelScope,
        SharingStarted.Lazily,
        CommentState.Loading
    )

    override fun getCommentsList(parentId: String, threadId: String) {
        super.getCommentsList(parentId, threadId)
        viewModelScope.launch {
            getUserProfileUseCase.invoke().collect { response ->
                if (response is Response.Success) {
                    selfPublicProfileId.value = response.data.publicProfileId
                    profileAvatar.value = response.data.profileImage?.url ?: ""
                }
            }
        }
    }
}

