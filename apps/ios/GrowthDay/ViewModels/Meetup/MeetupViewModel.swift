import Foundation
import SwiftUI
import Amplify

@Observable
class MeetupViewModel {
    var meetup: Meetup?
    var meetupRSPV: EventRsvp?
    var isLoading = false
    var rsvpLoading = false
    var isOptionsModalPresented = false

    var onUpdateSubscription: AmplifyAsyncThrowingSequence<GraphQLSubscriptionEvent<MeetupLiveStateResponse>>? = nil
    var onUpdateSubscriptionState: SubscriptionConnectionState = .disconnected

    var isHost: Bool?
    var owner: String?
    var publicProfileId: String?


    var dailyRoomUrl: URL?
    var dailyJoinToken: String?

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

    func loadMeetup(meetupId: String, owner: String, publicProfileId: String) async {
        guard meetupId != meetup?.id else { return }
        isLoading = true
        defer { isLoading = false }
        self.meetup = await GrowthDayAPI.query(request: .getMeetup(id: meetupId))
        self.owner = owner
        self.publicProfileId = publicProfileId

        do {
            guard let hostUser = try await meetup?.author else {
                return
            }
            self.isHost = publicProfileId == hostUser.publicProfileId
        } catch {
            print("Failed to fetch author data: \(error)")
        }
    }
    
    func refreshMeetup() async {
        if let meetupId = meetup?.id{
            self.meetup = await GrowthDayAPI.query(request: .getMeetup(id: meetupId))
        }
    }
    
    func getMeetupRSVP() async {
        guard let owner = owner, let meetupId = meetup?.id else { return }
        rsvpLoading = true
        defer { rsvpLoading = false }
        meetupRSPV = await GrowthDayAPI.query(request: .getEventRsvp(owner: owner, parentId: meetupId))
    }

    func createMeetupRSVP() async {
        guard let owner = owner , let publicProfileId = publicProfileId,  let meetupId = meetup?.id, let startTime = meetup?.startTime.iso8601String else { return }
        rsvpLoading = true
        defer { rsvpLoading = false }
        meetupRSPV = await GrowthDayAPI.query(request:
                .createEventRsvp(
                    parentId: meetupId,
                    owner: owner,
                    createdAt: Temporal.DateTime.now().iso8601String,
                    parentType: EventRsvpParentType.meetup.rawValue,
                    userProfileId: owner,
                    eventStartTime: startTime,
                    meetupId: meetupId
                ))

        self.meetup = await GrowthDayAPI.query(request: .getMeetup(id: meetupId))
    }

    func deleteMeetupRSVP() async {
        guard let owner = owner, let meetupId = meetup?.id else { return }

        await GrowthDayAPI.query(request:
                .deleteEventRsvp(
                    parentId: meetupId,
                    owner: owner

                ))

        meetupRSPV = nil
    }

    func joinMeetup() async {
        guard let meetupId = meetup?.id else { return }
        rsvpLoading = true

        // Try to get live room URL, otherwise re-fetch meetup and try again
        if let url = meetup?.roomUrl {
            dailyRoomUrl = URL(string: url)
        } else {
            meetup = await GrowthDayAPI.query(request: .getMeetup(id: meetupId))
            if let url = meetup?.roomUrl  {
                dailyRoomUrl = URL(string: url)
            } else {
                rsvpLoading = false
                return
            }
        }

        if let result = await GrowthDayAPI.query(request: .joinMeetup(id: meetupId)) {
            dailyJoinToken = result.token
        }

        rsvpLoading = false
    }

    func startMeetup() async {
        guard let meetupId = meetup?.id else { return }
        rsvpLoading = true

        if let result = await GrowthDayAPI.query(request: .startMeetup(id: meetupId)) {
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

        if let result = await GrowthDayAPI.query(request: .endMeetup(id: meetupId)) {
            meetup?.liveState = result.liveState
        }
        rsvpLoading = false
    }


}
