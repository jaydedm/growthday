package com.growthday.models

import androidx.lifecycle.viewModelScope
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.services.api.response.Response
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class CommentViewModel @Inject constructor(
    private val getUserProfileUseCase: GetUserProfileUseCase,
) : BaseCommentsViewModel() {

    var selfPublicProfileId = ""
    var profileAvatar = ""

    override fun getCommentsList(parentId: String, threadId: String) {
        super.getCommentsList(parentId, threadId)
        viewModelScope.launch {
            getUserProfileUseCase.invoke().collect { response ->
                if (response is Response.Success) {
                    selfPublicProfileId = response.data.publicProfileId
                    profileAvatar = response.data.profileImage?.url ?: ""
                }
            }
        }
    }
}

