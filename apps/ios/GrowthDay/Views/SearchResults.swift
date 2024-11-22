import SwiftUI

struct SearchResultsView: View {
    @ObservedObject var formModel: SearchModel
    @State var searchResults: [any Searchable] = []
    @State var searchStatus: SearchStatus = .noQuery
    
    func handleSearchCardTap(item: any Searchable, index: Int) {
        Analytics.track(
            event: Click(
                id: item.id,
                type: .card,
                index: index,
                parentId: "Search Results",
                name: item.title,
                context: [
                    "collection": item.entityType as Any,
                    "link": item.id as Any
                ]
            )
        )
        self.formModel.query = ""
        dismissKeyboard()
    }
    
    var body: some View {
        ScrollView(showsIndicators: false) {
            switch searchStatus {
            case .noQuery:
                EmptyView()
            case .success:
                LazyVStack(alignment: .leading) {
                    ForEach(Array(searchResults.enumerated()), id: \.element.id) { index, item in
                        if (item.imageUrl != nil) {
                            SearchCard(item: item) {
                                handleSearchCardTap(item: item, index: index)
                            }
                            .onAppear {
                                if index == searchResults.count - 2 {
                                    Task {
                                        await formModel.nextPage(query: formModel.query)
                                    }
                                }
                            }
                            .padding(.bottom, 8)
                        }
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
    SearchResultsView(formModel: SearchModel())
}
