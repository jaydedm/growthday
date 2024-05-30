import SwiftUI

struct SearchResults: View {
    @State var formModel: SearchModel
    @State var searchResults: [any Searchable] = []
    @State var searchStatus: SearchStatus = .noQuery
    @Environment(HomeNavigation.self) private var homeNavigation
    
    func handleSearchCardTap(item: any Searchable, index: Int) {
//        Analytics.track(
//            event: Click(
//                id: item.slugId,
//                type: .card,
//                index: index,
//                parentId: "Search Results",
//                name: item.title,
//                context: [
//                    "collection": item.entityType as Any,
//                    "link": item.slugId as Any
//                ]
//            )
//        )
    }
    
    var body: some View {
        ScrollView(showsIndicators: false) {
            switch searchStatus {
            case .noQuery:
                EmptyView()
            case .success:
                LazyVStack(alignment: .leading) {
                    ForEach(Array(searchResults.enumerated()), id: \.element.slugId) { index, item in
                        SearchCard(item: item, homeNavigation: homeNavigation)
                            .onTapGesture(perform: { handleSearchCardTap(item: item, index: index) })
                            .onAppear {
                                if index == searchResults.count - 2 {
                                    Task {
                                        await formModel.nextPage(query: formModel.query, nextToken: formModel.nextToken)
                                    }
                                }
                            }
                            .padding(.bottom, 8)
                    }
                }
            case .noResults:
                NoResultsView(query: formModel.debouncedQuery)
            default:
                ProgressView()
            }
        }.onReceive(formModel.$status) {status in
            searchStatus = status
            searchResults = formModel.searchResults
        }
    }
}

struct NoResultsView: View {
    @State var query: String
    
    var body: some View {
        Text("We couldn't find results for \(query)")
            .typography(.heading4)
            
        Text("Please try your search again")
            .typography(.bodySmall)
    }
}

#Preview {
    SearchResults(formModel: SearchModel())
}
