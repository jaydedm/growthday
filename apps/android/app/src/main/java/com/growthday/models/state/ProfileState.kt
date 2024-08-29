package com.growthday.models.state

import com.amplifyframework.datastore.generated.model.UserProfile

sealed interface ProfileState {
    sealed interface Initial : ProfileState {
        data object Loading : Initial
        data object Error : Initial
    }

    data class Data(
        val profile: UserProfile?,
        val isSubmitting: Boolean = false,
        val editSocialBottomSheetState: EditSocialBottomSheetState = EditSocialBottomSheetState(),
        val editSettingsBottomSheetState: EditSettingsBottomSheetState = EditSettingsBottomSheetState(),
        val uploadImageState: EditSettingsBottomSheetType? = null,
    ) : ProfileState
}

enum class EditSocialMediaBottomSheetType(
    val title: String = "",
    val hint: String = ""
) {
    NONE,
    INSTAGRAM(
        title = "Instagram",
        hint = "@username"
    ),
    LINKEDIN(
        title = "Linkedin",
        hint = "https://linkedin.com/"
    ),
    WEBSITE(
        title = "Website",
        hint = "https://website.com"
    ),
    NAME
}

enum class EditSettingsBottomSheetType {
    NONE,
    SETTINGS,
    AVATAR,
    COVER,
    NAME
}

data class EditSocialBottomSheetState(
    val isOpen: Boolean = false,
    val sheetType: EditSocialMediaBottomSheetType = EditSocialMediaBottomSheetType.NONE,
)

data class EditSettingsBottomSheetState(
    val isOpen: Boolean = false,
    val sheetType: EditSettingsBottomSheetType = EditSettingsBottomSheetType.NONE,
)
