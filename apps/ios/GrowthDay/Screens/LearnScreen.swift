import SwiftUI
import Amplify

struct LearnScreen: View {
    @State var learnData = LearnScreenModel()
    
    var body: some View {
        ScrollView(showsIndicators: false) {
            if !learnData.recentPlayed.isEmpty {
                LearnShelf(items: learnData.recentPlayed, title: "Continue Learning", showAll: false)
            }
            LearnShelf(items: learnData.courses, title: "Courses")
            LearnShelf(items: learnData.replays, title: "Replays")
            Spacer()
        }
        .padding()
        .refreshable {
            print("refreshing")
        }
    }
}

#Preview {
    LearnScreen()
}
