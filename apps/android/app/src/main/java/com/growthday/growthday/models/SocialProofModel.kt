import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType

import com.amplifyframework.api.graphql.model.ModelMutation
import com.amplifyframework.api.graphql.model.ModelQuery

import com.amplifyframework.datastore.generated.model.SocialProof
import com.growthday.growthday.services.api.GrowthDayAPI
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.update

class SocialProofViewModel : ViewModel() {
    val socialProof = MutableStateFlow<SocialProof?>(null)

    fun getOrCreate(parentId: String) {
        viewModelScope.launch {
            val existingSocialProof = get(parentId)

            if (existingSocialProof == null) {
                create(parentId)
            } else {
                socialProof.value = existingSocialProof
            }
        }
    }

    suspend fun get(parentId: String): SocialProof? {
        return GrowthDayAPI.query(ModelQuery[SocialProof::class.java, parentId])
    }

    fun create(parentId: String) {
        viewModelScope.launch {
            val newSocialProof = SocialProof.builder()
                .parentId(parentId)
                .version(0)
                .likesCount(0)
                .commentsCount(0)
                .sharesCount(0)
                .build()

            val request = (ModelMutation.create(newSocialProof) as AppSyncGraphQLRequest)
                .newBuilder()
                .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
                .build<SocialProof>()

            val response = GrowthDayAPI.mutate(request)

            socialProof.value = response
        }
    }

    fun incrementShareCount() {
        var updatePending = true
        var retries = 0
        if (socialProof == null) {
            return
        }

        viewModelScope.launch {

            // Optimistic UI update
            socialProof.update { sp -> sp!!.copyOfBuilder().sharesCount(sp!!.sharesCount + 1).build() }

            while (updatePending && retries < 3) {
                retries += 1

                // Fetch Latest
                var existingSocialProof = get(socialProof.value!!.parentId)

                // Increment Version and Share count
                val newSharesCount = existingSocialProof?.sharesCount?.plus(1)
                val newVersion = existingSocialProof?.version?.plus(1)

                val newSocialProof = socialProof.value
                    ?.copyOfBuilder()
                    ?.sharesCount(newSharesCount)
                    ?.version(newVersion)
                    ?.build()

                // Try to make mutation on Share Count
                val request = (ModelMutation.update(newSocialProof!!) as AppSyncGraphQLRequest)
                    .newBuilder()
                    .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
                    .build<SocialProof>()

                val response = GrowthDayAPI.mutate(request)

                response.let {
                    socialProof.value = response
                    updatePending = false
                }
            }
        }
    }
}
