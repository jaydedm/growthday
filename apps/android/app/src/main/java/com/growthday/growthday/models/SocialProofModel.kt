import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.GraphQLRequest
import com.amplifyframework.api.graphql.model.ModelMutation
import com.amplifyframework.api.graphql.model.ModelQuery
import com.amplifyframework.core.model.query.predicate.QueryField
import com.amplifyframework.core.model.query.predicate.QueryPredicate
import com.amplifyframework.datastore.generated.model.SocialProof
import com.growthday.growthday.services.api.GrowthDayAPI
import kotlinx.coroutines.launch
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import android.util.Log

class SocialProofViewModel : ViewModel() {
    var socialProof by mutableStateOf<SocialProof?>(null)
        private set

    fun loadSocialProof(parentId: String) {
        viewModelScope.launch {
            val result = GrowthDayAPI.query(ModelQuery.get(SocialProof::class.java, parentId))
            result?.let {
                socialProof = it
            }
        }
    }

    fun incrementShareCount(parentId: String?) {
        if (parentId != null) {
            viewModelScope.launch {
                val result = GrowthDayAPI.query(ModelQuery.get(SocialProof::class.java, parentId))
                val updatedSocialProof = result?.let {
                    it.copyOfBuilder()
                        .sharesCount((it.sharesCount ?: 0) + 1)
                        .version((it.version ?: 0) + 1) // Increment version
                        .build()
                } ?: SocialProof.builder()
                    .parentId(parentId)
                    .sharesCount(1)
                    .version(1)
                    .build()
                saveSocialProof(updatedSocialProof)
            }
        }
    }

    private suspend fun queryLatestSocialProof(parentId: String): SocialProof? {
        return withContext(Dispatchers.IO) {
            GrowthDayAPI.query(ModelQuery.get(SocialProof::class.java, parentId))
        }
    }

    private fun saveSocialProof(socialProof: SocialProof, retryCount: Int = 0) {
        viewModelScope.launch {
            val request: GraphQLRequest<SocialProof> = if (socialProof.version == 1) {
                (ModelMutation.create(socialProof) as AppSyncGraphQLRequest).newBuilder()
                    .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
                    .build()
            } else {
                val predicate: QueryPredicate = QueryField.field("version").eq(socialProof.version - 1)
                (ModelMutation.update(socialProof, predicate) as AppSyncGraphQLRequest).newBuilder()
                    .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
                    .build()
            }

            val result = GrowthDayAPI.mutate(request)
            if (result != null) {
                this@SocialProofViewModel.socialProof = result
            } else {
                if (retryCount < 3) {
                    // Query the latest version from the backend
                    val latestSocialProof = queryLatestSocialProof(socialProof.parentId)
                    if (latestSocialProof != null) {
                        // Retry with incremented version based on the latest version
                        val incrementedSocialProof = latestSocialProof.copyOfBuilder()
                            .sharesCount((latestSocialProof.sharesCount ?: 0) + 1)
                            .version((latestSocialProof.version ?: 0) + 1)
                            .build()
                        saveSocialProof(incrementedSocialProof, retryCount + 1)
                    } else {
                        Log.d("SocialProof", "Failed to query the latest version for retry")
                    }
                } else {
                    // Handle other errors or max retry reached
                    Log.d("SocialProof", "Save failed or max retry reached")
                }
            }
        }
    }
}
