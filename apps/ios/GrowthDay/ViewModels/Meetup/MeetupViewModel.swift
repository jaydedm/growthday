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
    
    
    var dailyRoomUrl: URL?
    var dailyJoinToken: String?
    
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
        guard let owner, let meetupId = meetup?.id else { return }
        rsvpLoading = true
        
        // Try to get live room URL, otherwise re-fetch meetup and try again
        if let url = getLiveRoomUrl() {
            dailyRoomUrl = URL(string: url)
        } else {
            meetup = await GrowthDayAPI.query(request: .getMeetup(id: meetupId))
            if let url = getLiveRoomUrl() {
                dailyRoomUrl = URL(string: url)
            } else {
                rsvpLoading = false
                return
            }
        }
        
        if let result = await GrowthDayAPI.query(request: .joinMeetup(slugId: meetupId)) {
            dailyJoinToken = result.token
        }
        
        rsvpLoading = false
    }
    
    func startMeetup() async {
        guard let owner, let meetupId = meetup?.id else { return }
        rsvpLoading = true
        
        if let result = await GrowthDayAPI.query(request: .startMeetup(slugId: meetupId)) {
            if let url = result.url {
                dailyRoomUrl = URL(string: url)
            }
            dailyJoinToken = result.token
        }
        
        rsvpLoading = false
    }
    
    func onLeave(endCall: Bool) async {
        guard endCall, let meetupId = meetup?.id else { return }
        rsvpLoading = true
        
        if let result = await GrowthDayAPI.query(request: .endMeetup(slugId: meetupId)) {
            meetup?.liveState = result.liveState
        }
        
        rsvpLoading = false
    }
    
    private func getLiveRoomUrl() -> String? {
        return meetup?.assets?.items.first(where: { $0.assetType == .liveRoomUrl })?.locator
    }
}
