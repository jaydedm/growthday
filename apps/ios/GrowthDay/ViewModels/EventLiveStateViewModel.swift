import Foundation
import SwiftUI
import Amplify

@Observable
class EventLiveStateViewModel {
    var event: EventEntity?
    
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


    func loadEvent(eventId: String) async {
        guard eventId != event?.id else { return }
        self.event = await GrowthDayAPI.query(request: .getEvent(id: eventId))
    }
    
    func refresh() async {
        if let eventId = event?.id {
            self.event = await GrowthDayAPI.query(request: .getEvent(id: eventId))
        }
    }
}
