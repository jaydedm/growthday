package com.growthday.models.state

import com.amplifyframework.datastore.generated.model.ReferralEarningsSummary
import com.amplifyframework.datastore.generated.model.ReferralProfile

sealed interface ReferralInfoState {
    data object Loading : ReferralInfoState
    data object Error : ReferralInfoState
    data class Data(
        val referralProfile: ReferralProfile?,
        val referralEarningsSummary: ReferralEarningsSummary?,
    ) : ReferralInfoState
}
