import Daily

public struct DailyCallParticipants: Equatable {
    public var count: Int { 1 + remote.count }

    public let local: DailyCallParticipant


    /// - Note: Iterating over this dictionary should be done with careful consideration of the performance
    /// impact in large calls.
    public let remote: [DailyCallParticipant.ID: DailyCallParticipant]

    /// The participants that can be visible in the UI
    ///
    /// The `Int` keys of this dictionary are ordered based on the following:
    /// - The active speaker.
    /// - Recent speakers with video.
    /// - Recent speakers without video.
    /// - Participants with video who have recently joined the call.
    /// - Participants who have recently joined the call.
    ///
    /// A dictionary is used, so it is possible to have some positions that do not currently have a
    /// participant, which can be useful for some animations. Currently the index primarily represents a
    /// position within the grid layout, but it can be replaced with an enum in the future if UI needs evolve.
    /// One such case might be a different layout with a larger tile for a presentation, which could be
    /// modeled as shown below.
    ///
    /// ```
    /// enum TypeType {
    ///     case presentation
    ///     case grid(Int)
    /// }
    /// ```
    public let visible: [Int: DailyCallParticipant]
    public let hasScreenSharingParticipant: Bool

    /// Makes a stabilized copy of the newly visible participants.
    ///
    /// Existing participants from the previous value will maintain a stable position in the UI, with new and
    /// existing participants that were displaced by the total number of visible participants decreasing will
    /// be placed in available positions in priority order.
    ///
    /// - Parameter other: the new participants.
    /// - Returns: a stabilized copy of the new participants.
    public func stabilize(_ other: DailyCallParticipants) -> DailyCallParticipants {
        // We need to know the max index to determine which existing participants will be displaced.
        let maxExistingIndex = min(visible.count, other.visible.count) - 1

        // Make a dictionary that can be used to filter and access the newly visible participants.
        let otherParticipantsByID = other.visible
            .reduce(into: [:]) { $0[$1.value.id] = $1.value }

        // Filter the existing participants to remove those that will be displaced and also exist in the newly
        // visible participants.
        let existingParticipantEntries = visible
            .filter { $0.key <= maxExistingIndex }
            .filter { otherParticipantsByID.keys.contains($0.value.id) }
            .compactMapValues { otherParticipantsByID[$0.id] }

        // Make a set to filter existing participants from the newly visible participants.
        let existingParticipantIDs = Set(existingParticipantEntries.values.map(\.id))

        // Make an iterator for the unplaced participants, so they can be placed in new positions not already
        // occupied by existing participants, in priority order. The values from `other.visible` *must* be
        // used because the values in `visible` will be stale when this method is called.
        var unplacedParticipants = (0 ..< other.visible.count)
            .compactMap { other.visible[$0] }
            .filter { existingParticipantIDs.contains($0.id) == false }
            .makeIterator()

        // Collect all participants, placing existing participants by their previous index and using the next
        // participant from the `unplacedParticipants` iterator for indices that are not yet occupied.
        let newVisible = (0 ..< other.visible.count)
            .reduce(into: [:]) { $0[$1] = existingParticipantEntries[$1] ?? unplacedParticipants.next() }

        return DailyCallParticipants(
            local: other.local,
            remote: other.remote,
            visible: newVisible,
            hasScreenSharingParticipant: other.hasScreenSharingParticipant
        )
    }
}

extension DailyCallParticipants {
    /// A builder that makes `CallParticipants` values.
    struct Builder: Equatable {
    
        /// The local participant.
        private(set) var local: DailyCallParticipant

        private let limit: Int

        /// Makes a builder using the specified values.
        ///
        /// - Parameters:
        ///   - local: the local participant.
        ///   - limit: the limit for the maximum number of participants to be shown in the UI.
        init(local: DailyCallParticipant, limit: Int = 8) {
            self.local = local
            self.limit = limit
        }

        /// All remote participants in the call.
        private(set) var remote: [DailyCallParticipant.ID: DailyCallParticipant] = [:]

        /// A limited number of speakers, ordered by speaking recency.
        private(set) var speakerOrder: [DailyCallParticipant.ID] = []

        /// A limited number of participants, ordered by join recency.
        private(set) var joinOrder: [DailyCallParticipant.ID] = []

        /// The active speaker.
        var activeSpeaker: DailyCallParticipant? {
            didSet {
                // Do not track the local participant because they are not shown in the grid.
                if let activeSpeaker, activeSpeaker.isLocal == false {
                    speakerOrder.removeAll(where: { $0 == activeSpeaker.id })

                    // We do not use the limit for speaker order to preserve the order of participants that
                    // could become visible again after higher priority participants leave.
                    speakerOrder.append(activeSpeaker.id)
                }
            }
        }

        /// Builds a prioritized view of all visible participants in the call.
        ///
        /// Visible participants are ordered based on the following.
        /// - The active speaker.
        /// - Recent speakers with video.
        /// - Recent speakers without video.
        /// - Participants with video who have recently joined the call.
        /// - Participants who have recently joined the call.
        ///
        /// - Returns: a prioritized view of all visible participants in the call.
        func build() -> DailyCallParticipants {
            var ids: Set<DailyCallParticipant.ID> = []
            var newVisible: [Int: DailyCallParticipant] = [:]
            var hasScreenSharing = false

            // Check if there is a screen-sharing participant and prioritize them
            let screenSharingParticipant = remote.values.first(where: { $0.isSharingScreen })
            if let screenSharingParticipant {
                hasScreenSharing = true
                newVisible[0] = screenSharingParticipant // Ensure screen-sharing participant is at index 0
                ids.insert(screenSharingParticipant.id)
            }

            // Appends a participant if the limit is not yet exceeded, and they do not exist in `newVisible`.
            func append(_ participant: DailyCallParticipant) {
                guard ids.count < limit else { return }
                guard ids.contains(participant.id) == false else { return }

                // Find the next available index for the participant
                let nextIndex = newVisible.count
                ids.insert(participant.id)
                newVisible[nextIndex] = participant
            }

            // Appends the specified participants in order and partitioned by video.
            func append(_ participantIDs: [DailyCallParticipant.ID]) {
                var withVideo: [DailyCallParticipant] = []
                var withoutVideo: [DailyCallParticipant] = []

                let participants = participantIDs
                    .compactMap { remote[$0] }

                for participant in participants {
                    if participant.hasVideo {
                        withVideo.append(participant)
                    } else {
                        withoutVideo.append(participant)
                    }
                }

                withVideo.forEach { append($0) }
                withoutVideo.forEach { append($0) }
            }

            // Skip adding screen-sharing participant again
            let remainingParticipants = remote.values.filter { !$0.isSharingScreen }

            // First, we prepend the active speaker if not already in `newVisible`
            if let activeSpeaker, activeSpeaker.isLocal == false, !ids.contains(activeSpeaker.id) {
                append(activeSpeaker)
            }

            append(speakerOrder.reversed())
            append(joinOrder.reversed())

            return DailyCallParticipants(
                local: local,
                remote: remote,
                visible: newVisible,
                hasScreenSharingParticipant: hasScreenSharing
            )
        }

        /// Handles participants that have joined the call.
        ///
        /// - Parameter participant: the participant that joined the call.
        mutating func handleJoined(_ participant: DailyCallParticipant) {
            assert(participant.isLocal == false, "Unexpected join event for the local participant.")

            // We do not use the limit for join order to preserve the order of participants that could become
            // visible again after higher priority participants leave.
            joinOrder.append(participant.id)

            remote[participant.id] = participant
        }

        /// Handles participants that have been updated.
        ///
        /// - Parameter participant: the participant that joined the call.
        mutating func handleUpdated(_ participant: DailyCallParticipant) {
            if participant.isLocal {
                local = participant
            } else {
                remote[participant.id] = participant

                if activeSpeaker?.id == participant.id {
                    activeSpeaker = participant
                }
            }
        }

        /// Handles participants that have left the call.
        ///
        /// - Parameter participant: the participant that left the call.
        mutating func handleLeft(_ participant: DailyCallParticipant) {
            assert(participant.isLocal == false, "The local participant cannot be removed.")

            joinOrder.removeAll { $0 == participant.id }
            speakerOrder.removeAll { $0 == participant.id }

            if activeSpeaker?.id == participant.id {
                activeSpeaker = nil
            }

            remote.removeValue(forKey: participant.id)
        }
    }
}

extension DailyCallParticipants.Builder {
    @MainActor
    /// Makes a builder for the specified call client.
    ///
    /// - Parameter callClient: the call client for which to make a builder.
    init(_ callClient: CallClient) {
        self.init(local: DailyCallParticipant(callClient.participants.local, camera: callClient.inputs.camera))
    }
}
