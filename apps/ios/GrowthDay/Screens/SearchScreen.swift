import SwiftUI

struct SearchScreen: View {
    @Environment(HomeNavigation.self) private var homeNavigation
    @State var searchModel = MediaSearchModel()
    
    var body: some View {
        SearchForm(formModel: searchModel)
            .padding([.leading, .trailing], 12)
            .padding(.bottom, 8)
        SearchResults(formModel: searchModel)
            .padding([.leading, .trailing], 16)
        Spacer()
    }
}

#Preview {
    SearchScreen().environment(HomeNavigation())
}
