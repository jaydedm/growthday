import SwiftUI
import Amplify

struct LearnScreen: View {
    @State var learnData = LearnScreenModel()

    var body: some View {
        ScrollView(showsIndicators: false) {
            if !learnData.recentlyPlayed.isEmpty {
                LearnShelf(items: learnData.recentlyPlayed, title: "Continue Learning", showAll: false)
                    .padding(.bottom, 36)
            }
            LearnShelf(items: learnData.events, title: "Workshops", height: 300)
            LearnShelf(items: learnData.courses, title: "Courses")
                .padding(.bottom, 36)
            LearnShelf(items: learnData.replays, title: "Replays")
                .padding(.bottom, 36)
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
