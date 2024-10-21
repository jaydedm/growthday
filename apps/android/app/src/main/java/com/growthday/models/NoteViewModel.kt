package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import aws.smithy.kotlin.runtime.time.Instant
import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.model.ModelMutation
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.Note
import com.amplifyframework.datastore.generated.model.NoteParentType
import com.amplifyframework.datastore.generated.model.NotePinnedState
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.queries.listNoteByEntityIDAndEntityPosition
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class NoteViewModel : ViewModel() {
    // StateFlow to hold the content of the note
    private val _noteContent = MutableStateFlow("")
    val noteContent: StateFlow<String> = _noteContent

    // StateFlow to hold the Note object
    private val _note = MutableStateFlow<Note?>(null)
    val note: StateFlow<Note?> = _note

    // StateFlow to indicate loading state
    private val _isLoading = MutableStateFlow(true)
    val isLoading: StateFlow<Boolean> = _isLoading

    // StateFlow to indicate saving state
    private val _isSaving = MutableStateFlow(false)
    val isSaving: StateFlow<Boolean> = _isSaving

    // Function to load note content based on entityId
    fun loadNoteContent(parentId: String) {
        viewModelScope.launch {
            listNoteByEntityIDAndEntityPosition(parentId)?.let {
                if (it.isNotEmpty()) {
                    _note.value = it.first()
                    _noteContent.value = it.first().content
                }
                _isLoading.value = false
            }
        }
    }

    // Function to update note content
    fun updateNoteContent(newContent: String) {
        _noteContent.value = newContent
    }

    // Function to save note, either update or create based on existing note
    fun saveNote(parentId: String, parentType: NoteParentType, entityType: EntityType?) {
        viewModelScope.launch {
            val trimmedContent = _noteContent.value.trim()
            val oldContent = _note.value?.content?.trim()

            if (_note.value != null) {
                // If the note exists and content has changed, update it
                if (oldContent != trimmedContent) {
                    updateNote(_note.value, trimmedContent)
                }
            } else {
                // If the note does not exist and content is not empty, create it
                if (trimmedContent.isNotEmpty()) {
                    createNewNote(
                        trimmedContent,
                        parentId,
                        parentType,
                        entityType
                    )
                }
            }
        }
    }

    // Suspend function to create a new note
    private suspend fun createNewNote(
        noteContent: String,
        parentId: String,
        parentType: NoteParentType,
        entityType: EntityType?,
    ) {
        _isSaving.value = true

        val newNote = Note.Builder()
            .parentType(parentType)
            .entityType(entityType)
            .pinnedState(NotePinnedState.UNPINNED)
            .createdAt(Temporal.DateTime(Instant.now().toString()))
            .build()
            .copyOfBuilder()
            .entityId(parentId)
            .content(noteContent)
            .parentId(parentId)
            .build()

        val createdNote = GrowthDayAPI.mutate(ModelMutation.create(newNote))
        // Update the _note state with the created note
        _note.value = createdNote
        _isSaving.value = false
    }


    private suspend fun updateNote(note: Note?, noteContent: String) {
        _isSaving.value = true
        try {
            if (note != null) {
                // Update existing note
                val noteToSave = note.copyOfBuilder().owner(null).content(noteContent).build()
                val req = (ModelMutation.update(noteToSave) as AppSyncGraphQLRequest).newBuilder()
                    .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
                    .build<Note>()
                GrowthDayAPI.mutate(req)
            }
        } finally {
            _isSaving.value = false
        }
    }
}
