import SwiftUI
import Amplify

@Observable
class MeetupListViewModel {
    var meetupItems: [Meetup] = []
    var nextMeetupToken: String? = nil
    var hasFetchedAllMeetups = false
    var isLoading = false
    
    var selectedTab: Filterable = MeetupListTabs.explore {
        didSet { Task { await reloadMeetups()}}
    }
    
    func loadMeetups() async {
        guard !isLoading else { return }
        isLoading = true
        
        if selectedTab as! MeetupListTabs == .explore || selectedTab as! MeetupListTabs == .hosting {
            let meetupResponse = await GrowthDayAPI.query(request: .listMeetups(nextToken: nextMeetupToken))
            
            guard let meetups = meetupResponse?.items else {
                isLoading = false
                return
            }
            
            meetupItems.append(contentsOf: meetups)
            nextMeetupToken = meetupResponse?.nextToken
        
            if nextMeetupToken == nil  {
                hasFetchedAllMeetups = true
            }
            
            
        }else{
            // todo handle using rsvp
            
        }
        isLoading = false
        
        
    }
    
    private func reloadMeetups() async {
        meetupItems = []
        nextMeetupToken = nil
        hasFetchedAllMeetups = false
        
        await loadMeetups()
    }
    
    var hasNextPage: Bool {
        return nextMeetupToken != nil
    }
    
    func fetchNextPage() async {
        await loadMeetups()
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
