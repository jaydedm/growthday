package com.growthday.models

import android.content.Context
import android.net.Uri
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.datastore.generated.model.GrowthCoinTransaction
import com.amplifyframework.datastore.generated.model.GrowthCoinTransactionSource
import com.amplifyframework.datastore.generated.model.GrowthCoinTransactionSourceEvent
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.services.UserBackService
import com.growthday.services.api.response.Response
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import javax.inject.Inject

@HiltViewModel
class FeedbackViewModel @Inject constructor(
    private val getUserProfileUseCase: GetUserProfileUseCase,
) : ViewModel() {

    var primaryCategory: String by mutableStateOf("")
    var secondaryCategory: String by mutableStateOf("")
    var title: String by mutableStateOf("")
    var description: String by mutableStateOf("")
    var imageUri: Uri? by mutableStateOf(null)
    var isSubmitting: Boolean by mutableStateOf(false)
    var selectedImageItems: List<Any> by mutableStateOf(listOf())
    var growthCoin: GrowthCoinTransaction? by mutableStateOf(null)
    private var _growthCoinTransactionModel = GrowthCoinTransactionModel()

    val feedbackFeatureCategories = listOf(
        "Home", "Journal", "Life Scores", "Checklists", "Challenges", "Learn",
        "Community", "Profile", "Notes", "Notifications", "Other issue"
    )

    fun submitFeedback(context: Context, email: String, type: String, onSuccess: () -> Unit) {
        isSubmitting = true

        viewModelScope.launch {
            getUserProfileUseCase.invoke().collect { response ->
                val displayName = (response as? Response.Success)?.data?.displayName.orEmpty()
                UserBackService(context).submitFeedback(
                    subject = title,
                    description = description,
                    type = type,
                    primaryCategory = primaryCategory,
                    secondaryCategory = secondaryCategory,
                    imageUri = imageUri,
                    name = displayName,
                    email = email,
                    onSuccess = {
                        reset()
                        onSuccess()
                        isSubmitting = false
                    },
                    onError = { _ ->
                        isSubmitting = false
                    }
                )
            }
        }
    }

    fun rewardCoin(sourceEvent: GrowthCoinTransactionSourceEvent) {
        viewModelScope.launch {
            val coinTransaction = withContext(Dispatchers.IO) {
                _growthCoinTransactionModel.createGrowthCoinTransaction(
                    coinsAdded = 1,
                    source = GrowthCoinTransactionSource.FEEDBACK,
                    sourceEvent = sourceEvent,
                    shouldNotAddCoinsCallback = coinTransactionValidator
                )
            }
            growthCoin = coinTransaction
        }
    }

    private val coinTransactionValidator: (Any?, Any?, Any?) -> Boolean = { _, _, _ ->
        false
    }

    fun reset() {
        primaryCategory = ""
        secondaryCategory = ""
        title = ""
        description = ""
        imageUri = null
        selectedImageItems = listOf()
        isSubmitting = false
    }
}
