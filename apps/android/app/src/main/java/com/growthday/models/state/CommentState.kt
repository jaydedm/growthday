package com.growthday.models.state

sealed interface CommentState {
    data object Loading : CommentState
    data class Data(
        val selfPublicProfileId: String = "",
        val profileAvatar: String = "",
    ) : CommentState

    data class Error(val message: String) : CommentState
}
