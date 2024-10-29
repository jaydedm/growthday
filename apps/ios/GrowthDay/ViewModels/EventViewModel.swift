import Foundation
import SwiftUI
import Amplify

@Observable
class EventViewModel {
    var event: EventEntity?
    var eventRSPV: EventRsvp?
    var isLoading = false
    var rsvpLoading = false
    var isOptionsModalPresented = false
    var owner: String?
    var publicProfileId: String?

    var onUpdateSubscription: AmplifyAsyncThrowingSequence<GraphQLSubscriptionEvent<EventEntityLiveStateResponse>>? = nil
    var onUpdateSubscriptionState: SubscriptionConnectionState = .disconnected

    deinit {
        onUpdateSubscription?.cancel()
    }

    func subscribeToEventUpdateEvents(parentId: String?) {
        guard let id = parentId, onUpdateSubscriptionState == .disconnected else { return }
        Task {
            onUpdateSubscription = await GrowthDayAPI.subscribe(request: .onEventEntityUpdateSubscription(id: id))
            if let onUpdateSubscription {
                for try await subscriptionEvent in onUpdateSubscription {
                    handleEventUpdateEvent(subscriptionEvent)
                }
            }
        }
    }

    func handleEventUpdateEvent(_ event: GraphQLSubscriptionEvent<EventEntityLiveStateResponse>) {
        switch event {
        case .connection(let connectionState):
            onUpdateSubscriptionState = connectionState
        case .data(let result):
            switch result {
            case .success(let entity):
                self.event?.liveState = entity.liveState
            case .failure(let error):
                print("error with onUpdate event Subscription: \(error)")
            }
        }
    }


    func loadEvent(eventId: String, owner: String, publicProfileId: String) async {
        guard eventId != event?.id else { return }
        isLoading = true
        defer { isLoading = false }
        self.event = await GrowthDayAPI.query(request: .getEvent(id: eventId))
        self.owner = owner
        self.publicProfileId = publicProfileId

    }

    func getEventRsvp() async {
        guard let owner = owner, let eventId = event?.id else { return }
        rsvpLoading = true
        defer { rsvpLoading = false }
        eventRSPV = await GrowthDayAPI.query(request: .getEventRsvp(owner: owner, parentId: eventId))
    }

    func createEventRsvp() async {
        guard let owner = owner , let publicProfileId = publicProfileId,  let eventId = event?.id, let startTime = event?.startTime?.iso8601String  else { return }
        rsvpLoading = true
        defer { rsvpLoading = false }
        eventRSPV = await GrowthDayAPI.query(
            request: .createEventRsvp(
                parentId: eventId,
                owner: owner,
                createdAt: Temporal.DateTime.now().iso8601String,
                parentType: EventRsvpParentType.event.rawValue,
                userProfileId: publicProfileId,
                eventStartTime: startTime,
                socialProofId: eventId
            )
                                             
        )

        self.event = await GrowthDayAPI.query(request: .getEvent(id: eventId))
    }


    func deleteEventRsvp() async {
        guard let owner = owner, let eventId = event?.id else { return }
        await GrowthDayAPI.query(request:
                .deleteEventRsvp(
                    parentId: eventId,
                    owner: owner

                ))
        eventRSPV = nil
    }
}
