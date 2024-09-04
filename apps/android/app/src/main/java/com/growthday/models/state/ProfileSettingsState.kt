package com.growthday.models.state

sealed interface ProfileSettingsState {
    sealed interface Initial : ProfileSettingsState {
        data object Loading : Initial
        data object Error : Initial
    }

    data class Data(
        val username: String?,
        val avatar: String?,
        val hasUpdateName: Boolean,
    ) : ProfileSettingsState
}
