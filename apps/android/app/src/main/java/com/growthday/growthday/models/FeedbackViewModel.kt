package com.growthday.growthday.models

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
import com.growthday.growthday.services.UserBackService
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class FeedbackViewModel : ViewModel() {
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
        "Home", "Journal", "Life scores", "Checklist", "Challenges", "Learn",
        "Community", "Profile", "Notes", "Notifications", "Other issue"
    )

    fun submitFeedback(context: Context,  onSuccess: () -> Unit,) {
        isSubmitting = true

        viewModelScope.launch {
            UserBackService(context).submitFeedback(
                subject = title,
                description = description,
                primaryCategory = primaryCategory,
                secondaryCategory = secondaryCategory,
                imageUri = imageUri,
                onSuccess = {
                    reset()
                    onSuccess()
                    isSubmitting = false
                },
                onError = { error ->
                    isSubmitting = false

                }
            )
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

    private val coinTransactionValidator: (Any?, Any?) -> Boolean = { _, _ ->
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
