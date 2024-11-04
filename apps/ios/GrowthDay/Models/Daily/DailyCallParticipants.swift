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
    public let screenSharingParticipant: DailyCallParticipant?
    
    /// Makes a stabilized copy of the new visible participants.
    ///
    /// This method ensures existing participants from the current `visible` dictionary maintain a stable
    /// position in the UI. Newly joined participants are added in available positions in priority order.
    ///
    /// - Parameters:
    ///   - currentVisible: The current visible participants dictionary.
    ///   - newVisible: The newly built visible participants dictionary.
    /// - Returns: A stabilized visible dictionary.
    public static func stabilize(
        currentVisible: [Int: DailyCallParticipant],
        newVisible: [Int: DailyCallParticipant]
    ) -> [Int: DailyCallParticipant] {
        let maxExistingIndex = min(currentVisible.count, newVisible.count) - 1
        
        // Create a dictionary of the new visible participants by their ID
        let newVisibleByID = newVisible.reduce(into: [:]) { $0[$1.value.id] = $1.value }
        
        // Filter current participants to retain stable positions for those who still exist in newVisible
        let existingEntries = currentVisible
            .filter { $0.key <= maxExistingIndex }
            .filter { newVisibleByID.keys.contains($0.value.id) }
            .compactMapValues { newVisibleByID[$0.id] }
        
        // Create a set of IDs to track which participants are already placed in existing positions
        let placedParticipantIDs = Set(existingEntries.values.map(\.id))
        
        // Iterator for new participants that were not in existing positions
        var unplacedParticipants = (0 ..< newVisible.count)
            .compactMap { newVisible[$0] }
            .filter { !placedParticipantIDs.contains($0.id) }
            .makeIterator()
        
        // Build stabilized visible dictionary, retaining existing positions and filling gaps
        return (0 ..< newVisible.count).reduce(into: [:]) { result, index in
            result[index] = existingEntries[index] ?? unplacedParticipants.next()
        }
    }
}

extension DailyCallParticipants {
    /// A builder that makes `CallParticipants` values.
    struct Builder: Equatable {

        /// The local participant.
        private(set) var local: DailyCallParticipant


        /// Makes a builder using the specified values.
        ///
        /// - Parameters:
        ///   - local: the local participant.
        init(local: DailyCallParticipant) {
            self.local = local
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

            let limit = (screenSharingParticipant == nil ? DailyVisibleParticipantlimit.nonScreenSharing : DailyVisibleParticipantlimit.screenSharing) - 1

            // Appends a participant if the limit is not yet exceeded, and they do not exist in `newVisible`.
            func append(_ participant: DailyCallParticipant) {
                guard ids.count < limit else { return }
                guard ids.contains(participant.id) == false else { return }

                ids.insert(participant.id)
                newVisible[newVisible.count] = participant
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

            // We prepend the active speaker, so they will still be first if they do not have video.
            if let activeSpeaker, activeSpeaker.isLocal == false {
                append(activeSpeaker)
            }

            append(speakerOrder.reversed())
            append(joinOrder.reversed())

            return DailyCallParticipants(
                local: local,
                remote: remote,
                visible: newVisible,
                screenSharingParticipant: screenSharingParticipant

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


struct DailyVisibleParticipantlimit {
    static let nonScreenSharing: Int = 8
    static let screenSharing: Int = 4
 }
