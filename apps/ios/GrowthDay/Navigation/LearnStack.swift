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
                    case .viewAll(let entityType):
                        if entityType == .challenge {
                            ChallengeViewAllScreen()
                        } else {
                            ViewAllScreen(entityType: entityType)
                        }
                    case .challengeDetail(let challengeId):
                        ChallengeScreen(challengeId: challengeId)

                    }
                }
        }
        .modelContainer(for: [UnsavedJournal.self])
    }
}

enum LearnStackNavigationPath: Hashable {
    case viewAll(entityType: EntityType)
    case challengeDetail(challengeId: String)

    var rawValue: String {
        switch self {
        case .viewAll:
            return "viewAll"
        case .challengeDetail:
            return "challengeDetail"
        }
    }
}

struct LearnStack_Previews: PreviewProvider {
    static var navigationPath = NavigationPath()

    static var previews: some View {
        LearnStack(navigationPath: .constant(navigationPath))
            .environment(MediaPlayerModel())
    }
}
