import SwiftUI
import Amplify

struct LearnScreen: View {
    @State var learnData = LearnScreenModel()
    
    var body: some View {
        ScrollView {
            CourseShelf(items: learnData.courses, title: "Courses")
            CourseShelf(items: learnData.replays, title: "Replays")
            Spacer()
        }.refreshable {
            print("refreshing")
        }
        .padding()
    }
}

#Preview {
    LearnScreen()
}
