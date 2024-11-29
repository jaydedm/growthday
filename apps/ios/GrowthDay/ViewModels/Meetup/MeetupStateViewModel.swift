import Foundation
import SwiftUI
import Amplify

@Observable
class MeetupStateViewModel {
    var meetup: Meetup?
    
    var onUpdateSubscription: AmplifyAsyncThrowingSequence<GraphQLSubscriptionEvent<MeetupLiveStateResponse>>? = nil
    var onUpdateSubscriptionState: SubscriptionConnectionState = .disconnected

    deinit {
        onUpdateSubscription?.cancel()
    }

    func subscribeToMeetupUpdateEvents(parentId: String?) {
        guard let parentId = parentId, onUpdateSubscriptionState == .disconnected else { return }
        Task {
            onUpdateSubscription = await GrowthDayAPI.subscribe(request: .onMeetupUpdateSubscription(id: parentId))
            if let onUpdateSubscription {
                for try await subscriptionEvent in onUpdateSubscription {
                    handleMeetupUpdateEvent(subscriptionEvent)
                }
            }
        }
    }

    
    func handleMeetupUpdateEvent(_ event: GraphQLSubscriptionEvent<MeetupLiveStateResponse>) {
        switch event {
        case .connection(let connectionState):
            onUpdateSubscriptionState = connectionState
        case .data(let result):
            switch result {
            case .success(let response):
                self.meetup?.liveState = response.liveState
            case .failure(let error):
                print("error with onUpdate meetup Subscription event: \(error)")
            }
        }
    }
    
    

    func loadMeetup(meetupId: String) async {
        guard meetupId != meetup?.id else { return }
        self.meetup = await GrowthDayAPI.query(request: .getMeetup(id: meetupId))

    }
    
}
