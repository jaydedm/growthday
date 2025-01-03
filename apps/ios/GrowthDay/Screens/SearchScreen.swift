import SwiftUI

struct SearchScreen: View {
    @State var searchModel = SearchModel()
    
    var body: some View {
        NavigationStack {
            SearchForm(formModel: searchModel)
                .padding([.leading, .trailing], 12)
                .padding(.bottom, 8)
            SearchResultsView(formModel: searchModel)
                .padding([.leading, .trailing], 16)
            Spacer()
        }
        .track("Search")
    }
}

#Preview {
    SearchScreen()
}
