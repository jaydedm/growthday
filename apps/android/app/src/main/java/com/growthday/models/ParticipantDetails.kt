package com.growthday.models

import co.daily.model.MediaState
import co.daily.model.MediaStreamTrack
import co.daily.model.Participant
import co.daily.model.ParticipantId

data class ParticipantDetails(
    val id: Id,
    var username: String,
    var videoTrack: MediaStreamTrack?,
    var camEnabled: Boolean,
    var micEnabled: Boolean,
    var isSharingEnabled: Boolean,
    var screenTrack: MediaStreamTrack?,
) {
    sealed class Id : Comparable<Id> {
        data object Local : Id()
        data class Remote(val uuid: ParticipantId) : Id()

        override fun compareTo(other: Id) = when (this) {
            Local -> when (other) {
                Local -> 0
                is Remote -> -1
            }

            is Remote -> when (other) {
                Local -> 1
                is Remote -> uuid.compareTo(other.uuid)
            }
        }
    }

    companion object {
        private const val defaultUsername = "Guest"

        fun from(participant: Participant) = ParticipantDetails(
            id = when (participant.info.isLocal) {
                true -> Id.Local
                false -> Id.Remote(participant.id)
            },
            username = participant.info.userName.takeIf { !it.isNullOrEmpty() } ?: defaultUsername,
            videoTrack = when (isMediaEnabled(participant.media?.camera?.state)) {
                false -> null
                true -> participant.media?.camera?.track
            },
            camEnabled = isMediaEnabled(participant.media?.camera?.state),
            micEnabled = isMediaEnabled(participant.media?.microphone?.state),
            isSharingEnabled = isMediaEnabled(participant.media?.screenVideo?.state),
            screenTrack = when (isMediaEnabled(participant.media?.screenVideo?.state)) {
                false -> null
                true -> participant.media?.screenVideo?.track
            }
        )

        val defaultLocal = ParticipantDetails(
            id = Id.Local,
            username = defaultUsername,
            videoTrack = null,
            camEnabled = true,
            micEnabled = true,
            isSharingEnabled = false,
            screenTrack = null
        )

        private fun isMediaEnabled(state: MediaState?) = when (state) {
            MediaState.blocked, MediaState.off, MediaState.interrupted, null -> false
            MediaState.receivable, MediaState.loading, MediaState.playable -> true
        }
    }
}
