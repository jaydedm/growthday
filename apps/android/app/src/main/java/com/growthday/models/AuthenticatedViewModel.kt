package com.growthday.models

import android.net.Uri
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.growthday.services.replicator.BranchReplicator
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class AuthenticatedViewModel @Inject constructor(
    private val branchReplicator: BranchReplicator,
) : ViewModel() {

    private val _branchDeepLinkUri = MutableStateFlow<Uri?>(null)
    val branchDeeplinkUri: StateFlow<Uri?> = _branchDeepLinkUri

    init {
        viewModelScope.launch {
            branchReplicator.uri.collect { uri ->
                _branchDeepLinkUri.value = uri
            }
        }
    }

    fun clearBranchEvent() {
        branchReplicator.clearEvent()
        _branchDeepLinkUri.value = null
    }

    fun testDeepLink(path: String) = branchReplicator.sendEvent(path)
}
