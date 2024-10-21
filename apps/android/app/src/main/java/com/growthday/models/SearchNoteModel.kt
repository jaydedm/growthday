package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.graphql.GraphQLRequest
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.api.graphql.model.ModelMutation
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.Note
import com.amplifyframework.datastore.generated.model.NotePinnedState
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.queries.listNotesByOwner
import com.growthday.services.api.queries.searchNotes
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class SearchNoteModel : ViewModel() {

    private val _notes = MutableStateFlow<List<Note>>(emptyList())
    val notes: StateFlow<List<Note>> = _notes

    private val _selectedEntityType = MutableStateFlow<EntityType?>(null)
    val selectedEntityType: StateFlow<EntityType?> = _selectedEntityType

    private val _isLoading = MutableStateFlow(false)
    val isLoading: StateFlow<Boolean> = _isLoading

    private val _hasMoreData = MutableStateFlow(true)
    val hasMoreData: StateFlow<Boolean> = _hasMoreData

    private val _showPinned = MutableStateFlow(false)
    val showPinned: StateFlow<Boolean> = _showPinned

    private val _query = MutableStateFlow("")
    val query: StateFlow<String> = _query

    private var currentFrom: Int = 0
    private val pageSize: Int = 10
    private var isFetching: Boolean = false
    private var nextRequest: GraphQLRequest<PaginatedResult<Note>>? = null

    init {
        searchNotes()
    }

    fun updateQuery(newQuery: String) {
        _query.value = newQuery
    }

    fun updateShowPinned(showPinned: Boolean) {
        _showPinned.value = showPinned
    }

    fun updateSelectedEntityType(entityType: EntityType?) {
        _selectedEntityType.value = entityType
    }

    private fun resetState() {
        _notes.value = emptyList()
        currentFrom = 0
        _hasMoreData.value = true
        _isLoading.value = true
        nextRequest = null
    }

    fun searchNotes() {
        resetState()
        loadMoreNotes()
    }

    fun loadMoreNotes() {
        if (isFetching || !hasMoreData.value) return
        isFetching = true

        viewModelScope.launch {
            try {
                val trimmedQuery = _query.value.trim()
                val entityType = _selectedEntityType.value
                val showPinned = _showPinned.value

                if (trimmedQuery.isNotEmpty() || entityType != null || showPinned) {
                    // Use searchNotes query
                    val entityTypeString = entityType?.toString()
                    val response = searchNotes(trimmedQuery, entityTypeString, currentFrom, pageSize)

                    response?.let { newNotes ->
                        val filteredNotes = newNotes.filter { !showPinned || it.pinnedState == NotePinnedState.PINNED }
                        _notes.value = _notes.value + filteredNotes

                        if (filteredNotes.size < pageSize) {
                            _hasMoreData.value = false
                        } else {
                            currentFrom += pageSize
                        }
                    } ?: run {
                        _hasMoreData.value = false
                    }
                } else {
                    val owner = AuthSessionModel.getUser().userId
                    val response = listNotesByOwner(owner = owner, limit = pageSize, nextRequest = nextRequest)
                    response.let { result ->
                        _notes.value = _notes.value + result.items
                        if(result.hasNextResult()) {
                            nextRequest = result.requestForNextResult
                            _hasMoreData.value =  true
                        }else{
                            _hasMoreData.value = false
                            nextRequest = null
                        }
                    }
                }
            } catch (e: Exception) {
                // Handle error appropriately
                println("Error loading notes: ${e.message}")
                _hasMoreData.value = false
            } finally {
                _isLoading.value = false
                isFetching = false
            }
        }
    }

    fun deleteNote(note: Note) {
        viewModelScope.launch {
            val index = _notes.value.indexOfFirst { it.parentId == note.parentId }

            if (index != -1) {
                // Optimistically remove the note from the list
                val updatedNotes = _notes.value.toMutableList()
                val removedNote = updatedNotes.removeAt(index)
                _notes.value = updatedNotes

                val req = (ModelMutation.delete(note) as AppSyncGraphQLRequest)
                val response = GrowthDayAPI.mutate(req)

                if (response == null) {
                    // Undo the optimistic update if the deletion fails
                    updatedNotes.add(index, removedNote)
                    _notes.value = updatedNotes
                }
            } else {
                // Note is not in the list, perform API call without optimistic update
                val req = (ModelMutation.delete(note) as AppSyncGraphQLRequest)
                GrowthDayAPI.mutate(req)
            }
        }
    }

    fun updateNote(note: Note) {
        viewModelScope.launch {
            val index = _notes.value.indexOfFirst { it.parentId == note.parentId }

            if (index != -1) {
                // Optimistically update the note in the list
                val updatedNotes = _notes.value.toMutableList()
                val originalNote = updatedNotes[index]
                updatedNotes[index] = note
                _notes.value = updatedNotes

                val req = (ModelMutation.update(note.copyOfBuilder().owner(null).build()) as AppSyncGraphQLRequest)
                val response = GrowthDayAPI.mutate(req)

                if (response == null) {
                    // Undo the optimistic update if the update fails
                    updatedNotes[index] = originalNote
                    _notes.value = updatedNotes
                } else {
                    // Update the note with the response from the server
                    updatedNotes[index] = response
                    _notes.value = updatedNotes
                }
            } else {
                // Note is not in the list, perform API call without optimistic update
                val req = (ModelMutation.update(note.copyOfBuilder().owner(null).build()) as AppSyncGraphQLRequest)
                GrowthDayAPI.mutate(req)
            }
        }
    }
}
