import SwiftUI
import Amplify

struct LearnScreen: View {
    @Environment(\.dismiss) private var dismiss
    @State var learnData = LearnScreenModel()
    @State var searchModel = SearchModel()
    @State var isShowingBrendonAI: Bool = false
    @State var isShowingSearch: Bool = false

    var body: some View {
        ScrollView(showsIndicators: false) {
            LazyVStack(spacing: 32) {
                SearchForm(formModel: searchModel)
                    .padding([.leading, .trailing], 16)
                
                if isShowingSearch {
                    SearchResultsView(formModel: searchModel)
                        .padding([.leading, .trailing], 16)
                } else {
                    LearnShelf(items: learnData.recentlyPlayed, title: "Continue Learning", showAll: false)
                    LearnShelf(items: learnData.events, title: "Upcoming Workshops", height: 300)
                    LearnShelf(items: learnData.courses, title: "Courses")
                    LearnShelf(items: learnData.replays, title: "Latest Classes")
                    LearnShelf(items: learnData.topPicks, title: "Top Picks For You", id: "recommendations-entity-carousel", showAll: false)
                    LearnShelf(items: learnData.trending, title: "Trending", id: "recommendations-entity-carousel", showAll: false)
                    LearnShelf(items: learnData.popular, title: "Popular", id: "recommendations-entity-carousel", showAll: false)
                    LearnShelf(items: learnData.masterclass, title: "Masterclass Series", tag: .masterclass)
                    LearnShelf(items: learnData.challenges, title: "Challenges", height: 381)
                    LearnShelf(items: learnData.ultra, title: "ULTRA Courses", tag: .ultra)
                    LearnShelf(items: learnData.ultraReplays, title: "ULTRA Replays", tag: .ultra)
                    LearnShelf(items: learnData.chpc, title: "CHPC Courses", tag: .chpc)
                    LearnShelf(items: learnData.chpcReplays, title: "CHPC Replays", tag: .chpc)
                }
            }
        }
        .contentMargins(.vertical, 16)
        .background(.appBackground)
        .toolbarBackground(.elevation1)
        .toolbarBackground(.visible, for: .navigationBar)
        .onReceive(searchModel.$query) { query in
            isShowingSearch = !query.isEmpty
        }
        .onTapGesture {
            dismissKeyboard()
        }
        .toolbar {
            Toolbars.learnToolbar(isShowingBrendonAI: $isShowingBrendonAI, dismiss: dismiss)
        }
        .onFirstAppear {
            learnData.onAppear()
        }
        .refreshable {
            learnData.onAppear()
        }
        .track("Learn")
    }
}

#Preview {
    LearnScreen()
}
