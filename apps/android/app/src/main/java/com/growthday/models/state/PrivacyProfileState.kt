package com.growthday.models.state

import com.amplifyframework.datastore.generated.model.UserProfile

sealed interface PrivacyProfileState {
    sealed interface Initial : PrivacyProfileState {
        data object Loading : Initial
        data object Error : Initial
    }

    data class Data(
        val profile: UserProfile?,
    ) : PrivacyProfileState
}
