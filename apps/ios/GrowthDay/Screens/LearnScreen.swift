import SwiftUI
import Amplify

struct LearnScreen: View {
    @State var learnData = LearnScreenModel()

    var body: some View {
        ScrollView(showsIndicators: false) {
            if !learnData.recentlyPlayed.isEmpty {
                LearnShelf(items: learnData.recentlyPlayed, title: "Continue Learning", showAll: false)
            }
            LearnShelf(items: learnData.courses, title: "Courses")
            LearnShelf(items: learnData.replays, title: "Replays")
            LearnShelf(items: learnData.challenges, title: "Challenges", height: 381)
            Spacer()
        }
        .refreshable {
            print("refreshing")
        }
    }
}

#Preview {
    LearnScreen()
}
