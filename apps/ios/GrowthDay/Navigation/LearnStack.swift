import SwiftUI
import AVFoundation
import Amplify

struct LearnStack: View {
    @Environment(MediaPlayerModel.self) private var player
    @Binding var navigationPath: NavigationPath

    var body: some View {
        NavigationStack(path: $navigationPath) {
            LearnScreen()
                .navigationDestination(for: LearnStackNavigationPath.self) { destination in
                    switch destination {
                    case .viewAll(let entityType, let tag):
                        if entityType == .challenge {
                            ChallengeViewAllScreen()
                        }else if entityType == .event {
                            EventViewAllScreen()
                        }  else {
                            ViewAllScreen(entityType: entityType, tag: tag)
                        }
                    case .challengeDetail(let challengeId):
                        ChallengeScreen(challengeId: challengeId)
                            .toolbar(.hidden, for: .tabBar)
                    case .eventDetail(eventId: let eventId):
                        EventScreen(eventId: eventId)
                            .toolbar(.hidden, for: .tabBar)
                    }
                }
        }
    }
}

enum LearnStackNavigationPath: Hashable {
    case viewAll(entityType: EntityType, tag: LearnShelfTag = .none)
    case challengeDetail(challengeId: String)
    case eventDetail(eventId: String)
    
    var rawValue: String {
        switch self {
        case .viewAll:
            return "viewAll"
        case .challengeDetail:
            return "challengeDetail"
        case .eventDetail:
            return "eventDetail"
        }
    }
}

struct LearnStackDeepLinkManager: DeepLinkFeatureManager {
    func handle(deepLink: String, navigationPath: Binding<NavigationPath>, selectedTab: Binding<AuthenticatedStackTab>, nestedTabRawValue: Binding<String>, player: MediaPlayerModel?) async -> Bool {
        
                
        if let params = Router.match(url: deepLink, patterns: ["/learn/courses/:courseId/:lessonId", "/learn/course/:courseId/:lessonId"]) {
            if let courseId = params["courseId"], let lessonId = params["lessonId"] {
                
                guard let entity = await GrowthDayAPI.query(request: .getEntity(id: lessonId)) else { return  false}
                                
                let lesson = CourseLesson(from: entity)
                await lesson.action(context: SearchContext(player: player))
                
                selectedTab.wrappedValue = .learn
                return true
            }
        }
        
        
        if let params = Router.match(url: deepLink, patterns: ["/learn/courses/:courseId", "/learn/course/:courseId"]) {
            if let courseId = params["courseId"] {
                guard let entity = await GrowthDayAPI.query(request: .getEntity(id: courseId)) else { return  false}
                                
                let course = Course(from: entity)
                await course.action(context: SearchContext(player: player))
                
                selectedTab.wrappedValue = .learn
                return true
            }
        }
        
        
        if let params = Router.match(url: deepLink, patterns: ["/learn/event/:eventId", "/learn/events/:eventId"]) {
            if let eventId = params["eventId"] {
                navigationPath.wrappedValue.append(LearnStackNavigationPath.eventDetail(eventId: eventId))
                selectedTab.wrappedValue = .learn
                return true
            }
        }
        
        if let params = Router.match(url: deepLink, patterns: ["/challenges/view/:challengeId", "/challenges/:challengeId", "/learn/challenges/:challengeId"]) {
            if let challengeId = params["challengeId"] {
                navigationPath.wrappedValue.append(LearnStackNavigationPath.challengeDetail(challengeId: challengeId))
                
                selectedTab.wrappedValue = .learn
                return true
            }
        }
        
        
        
        if Router.match(url: deepLink, patterns: ["/learn/challenges", "/challenges", "/challenges/*"]) != nil {
            selectedTab.wrappedValue = .learn
            navigationPath.wrappedValue.append(LearnStackNavigationPath.viewAll(entityType: .challenge))
            return true
        }
        
        if Router.match(url: deepLink, patterns: ["/learn/course", "/learn/courses", "/learn/course/*", "/learn/courses/*"]) != nil  {
            selectedTab.wrappedValue = .learn
            navigationPath.wrappedValue.append(LearnStackNavigationPath.viewAll(entityType: .course))
            return true
        }
        
        if Router.match(url: deepLink, patterns: ["/learn/event", "/learn/events", "/learn/event/*", "/learn/events/*"]) != nil {
            selectedTab.wrappedValue = .learn
            navigationPath.wrappedValue.append(LearnStackNavigationPath.viewAll(entityType: .event))
            return true
        }
        
        if Router.match(url: deepLink, patterns: ["/learn/replays", "/learn/replays/*"]) != nil {
            selectedTab.wrappedValue = .learn
            navigationPath.wrappedValue.append(LearnStackNavigationPath.viewAll(entityType: .replay))
            return true
        }
        
        
        if Router.match(url: deepLink, patterns:[ "/learn", "/learn/*"]) != nil {
            selectedTab.wrappedValue = .learn
            return true
        }
        return false
    }
}


struct LearnStack_Previews: PreviewProvider {
    static var navigationPath = NavigationPath()

    static var previews: some View {
        LearnStack(navigationPath: .constant(navigationPath))
            .environment(MediaPlayerModel())
    }
}
