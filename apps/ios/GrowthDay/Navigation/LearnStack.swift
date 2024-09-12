import SwiftUI
import AVFoundation
import Amplify

struct LearnStack: View {
    @Environment(MediaPlayerModel.self) private var player
    @State var learnNavigation = LearnNavigation()

    var body: some View {
        NavigationStack(path: $learnNavigation.screens) {
            LearnScreen()
        }.environment(learnNavigation)
            .modelContainer(for: [UnsavedJournal.self])
    }
}

@Observable class LearnNavigation {
    var screens: [LearnScreens] = []

    func goBack() -> () {
        if !screens.isEmpty {
            screens.removeLast()
        }
    }

    func navigate(to screen: LearnScreens) {
        Analytics.screen(screen.rawValue)
        switch screen {
        default:
            screens.append(screen)
        }
    }
}

enum LearnScreens: Hashable {
    case courses
    case viewAll(entityType: EntityType)

    var rawValue: String {
        switch self {
        case .courses:
            return "courses"
        case .viewAll:
            return "viewAll"
        }
    }
}

#Preview {
    LearnStack().environment(MediaPlayerModel())
}
