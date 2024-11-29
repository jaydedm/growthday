package com.growthday.services.replicator

import android.net.Uri
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class BranchReplicator @Inject constructor() {
    private val _uri = MutableStateFlow<Uri?>(null)
    val uri: StateFlow<Uri?> = _uri

    fun sendEvent(value: String) {
        _uri.value = (Uri.parse(value))
    }

    fun clearEvent() {
        _uri.value = null
    }
}
