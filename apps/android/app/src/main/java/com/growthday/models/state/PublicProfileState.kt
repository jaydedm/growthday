package com.growthday.models.state

import com.amplifyframework.datastore.generated.model.UserProfile

sealed interface PublicProfileState {
    sealed interface Initial : PublicProfileState {
        data object Loading : Initial
        data object Error : Initial
    }

    data class Data(val profile: UserProfile?) : PublicProfileState
}
