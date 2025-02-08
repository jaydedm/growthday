import SwiftUI
import Amplify

@Observable
class MeetupListViewModel {
    var meetupItems: [Meetup] = []
    var isLoading: Bool = true
    var isLoadingMore = false
    var loadingState: LoadingState = .initializing
    var query: String = ""
    var owner: String?
    
    @ObservationIgnored
    private var currentFrom: Int = 0
    @ObservationIgnored
    private var pageSize: Int = 30
    @ObservationIgnored
    private var isFetching: Bool = false
    @ObservationIgnored
    var hasMoreData: Bool = true
    @ObservationIgnored
    private var nextToken: String?
    
    var goingMeetupIds: Set<String> = []
    var rsvpMeetup: Meetup?
    
    var selectedTab: Filterable = MeetupListTabs.explore {
        didSet {
            Task {
                await search()
            }
        }
    }
    
    private func resetState() {
        self.meetupItems = []
        self.currentFrom = 0
        self.hasMoreData = true
        self.isLoading = true
        self.nextToken = nil
        self.goingMeetupIds = []
    }
    
    func search() async {
        resetState()
        await loadMeetups()
    }
    
    func loadMeetups() async {
        guard !isFetching && hasMoreData else { return }
        isFetching = true
        isLoadingMore = true
        
        if !meetupItems.isEmpty {
            loadingState = .loading
        }
        
        if selectedTab as! MeetupListTabs == .going {
            
            if let response = await GrowthDayAPI.query(request: .listEventRsvpByOwnerAndParentTypeAndEventStartTimeAndCreatedAt( parentType: .meetup, limit: pageSize, nextToken: nextToken )) {
                
                for meetupRsvp in response.items {
                    do {
                        guard let meetup = try await meetupRsvp.meetup else {
                            continue
                        }
                        self.meetupItems.append(meetup)
                        
                    } catch {
                        print("Failed to get meetup data from rsvp: \(error)")
                    }
                }
                self.nextToken = response.nextToken
                self.hasMoreData = self.nextToken != nil
                
            }
            
            isLoading = false
            isFetching  = false
            isLoadingMore = false
            if meetupItems.isEmpty {
                loadingState = .empty
            } else {
                loadingState = .loaded
            }
            
        } else {
            
            let isHostingTab = selectedTab as! MeetupListTabs == .hosting
            
            let meetupResponse = await GrowthDayAPI.query(request: .searchMeetup(query: query, visibility: isHostingTab ? [.private, .public] : [.public], liveState: isHostingTab ? [.live, .upcoming, .canceled, .ended] : [.live, .upcoming], hosting: isHostingTab, from: currentFrom, size: pageSize, sortDirection: "asc", sortField: "startTime"))
            
            guard let meetups = meetupResponse else {
                isLoading = false
                isLoadingMore = false
                isFetching  = false
                self.hasMoreData = false
                return
            }
            
            self.hasMoreData = meetupItems.count == self.pageSize
            self.currentFrom += meetupItems.count
            
            self.meetupItems.append(contentsOf: meetups)
            isLoading = false
            isFetching  = false
            isLoadingMore = false
            
            await processRSVPs(for: meetups)
            
            if meetupItems.isEmpty {
                loadingState = .empty
            } else {
                loadingState = .loaded
            }
        }
    }
    
    private func processRSVPs(for meetups: [Meetup]) async {
        guard let owner = owner else { return }
        await withTaskGroup(of: (Meetup.ID, Bool).self) { group in
            for meetup in meetups {
                group.addTask {
                    let rsvpExists = (await GrowthDayAPI.query(request: .getEventRsvp(owner: owner, parentId: meetup.id))) != nil
                    return (meetup.id, rsvpExists)
                }
            }
            
            for await (meetupId, rsvpExists) in group {
                if rsvpExists {
                    goingMeetupIds.insert(meetupId)
                } else {
                    goingMeetupIds.remove(meetupId)
                }
            }
        }
    }
    
    func createMeetupRSVP(meetup: Meetup, owner: String, publicProfileId: String) async {
        if (await GrowthDayAPI.query(request:
                .createEventRsvp(
                    parentId: meetup.id,
                    owner: owner,
                    createdAt: Temporal.DateTime.now().iso8601String,
                    parentType: EventRsvpParentType.meetup.rawValue,
                    userProfileId: owner,
                    eventStartTime: meetup.startTime.iso8601String,
                    meetupId: meetup.id
                ))) != nil {
            goingMeetupIds.insert(meetup.id)
            rsvpMeetup = meetup
        }
    }
    
}

enum MeetupListTabs: Filterable, CaseIterable {
    case explore, going, hosting
    
    var text: String {
        switch self {
        case .explore:
            return "Explore"
        case .going:
            return "Going"
        case .hosting:
            return "Hosting"
        }
    }
    
    var iconName: String? {
        return nil
    }
}
