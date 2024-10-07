import Foundation
import SwiftUI
import Amplify

@Observable
class MeetupViewModel {
    var meetup: Meetup?
    var meetupRSPV: EventRSVP?
    var isLoading = false
    var rsvpLoading = false
    var isOptionsModalPresented = false
    
    var onUpdateSubscription: AmplifyAsyncThrowingSequence<GraphQLSubscriptionEvent<MeetupLiveStateResponse>>? = nil
    var onUpdateSubscriptionState: SubscriptionConnectionState = .disconnected
   
    var isHost: Bool?
    var owner: String?

    deinit {
        onUpdateSubscription?.cancel()
    }
    
    func subscribeToMeetupUpdateEvents(parentId: String?) {
        guard let parentId = parentId, onUpdateSubscriptionState == .disconnected else { return }
        Task {
            onUpdateSubscription = await GrowthDayAPI.subscribe(request: .onMeetupUpdateSubscription(slugId: parentId))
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
    
    func loadMeetup(meetupId: String, owner: String, publicProfileId: String) async {
        guard meetupId != meetup?.id else { return }
        isLoading = true
        defer { isLoading = false }
        self.meetup = await GrowthDayAPI.query(request: .getMeetup(id: meetupId))
        self.owner = owner
        self.isHost = publicProfileId == meetup?.authorPublicProfileId
    }
    
    func getMeetupRSVP() async {
        guard let owner = owner, let meetupId = meetup?.id else { return }
        rsvpLoading = true
        defer { rsvpLoading = false }
        meetupRSPV = await GrowthDayAPI.query(request: .getEventRSVP(owner: owner, entityId: meetupId))
    }
    
    func createMeetupRSVP() async {
        guard let owner = owner, let meetupId = meetup?.id else { return }
        rsvpLoading = true
        defer { rsvpLoading = false }
        meetupRSPV = await GrowthDayAPI.mutate(request: .create(EventRSVP(entityId: meetupId, owner: owner, createdAt: Temporal.DateTime.now()), authMode: .amazonCognitoUserPools))
    }
    
    func deleteMeetupRSVP() async {
        guard let owner = owner, let meetupId = meetup?.id else { return }
        
        meetupRSPV = await GrowthDayAPI.mutate(request: .delete(EventRSVP(entityId: meetupId, owner: owner, createdAt: Temporal.DateTime.now()), authMode: .amazonCognitoUserPools))
    }
    
    func joinMeetup() async {
        
    }
    
    func startMeetup() async {
       
    }
    
    func onLeave(endCall: Bool) async {
        
    }
}
