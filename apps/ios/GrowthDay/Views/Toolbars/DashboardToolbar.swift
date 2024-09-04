import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func dashboardToolbar(isShowingSearch: Binding<Bool>, isShowingBrendonAI: Binding<Bool>) -> some ToolbarContent {
        ToolbarItem(placement: .navigationBarLeading) {
            NavigationLink {
                UserProfileView()
            } label: {
                HStack {
                    Image(systemName: "person.crop.circle")
                        .fontWeight(.light)
                        .frame(width: 24, height: 24)
                    Text("Hello, Striver!")
                }.foregroundColor(Color.gray)
            }
        }
        
        ToolbarItem(placement: .navigationBarTrailing) {
            HStack {
                Button( action: { isShowingBrendonAI.wrappedValue = true }) {
                    SwiftUI.Image("BrendonAI")
                        .resizable()
                        .aspectRatio(contentMode: .fit)
                        .frame(height: 24)
                }
                .foregroundColor(Color.gray)
                .fullScreenCover(isPresented: isShowingBrendonAI) { BrendonAIWebView() }
                
                NavigationLink {
                    NotificationsScreen()
                } label: {
                    Image(systemName: "bell")
                        .fontWeight(.light)
                        .frame(width: 24, height: 24)
                        .foregroundStyle(.gray)
                }

                Button(action: {
                    Analytics.track(event: Click(id: "search", type: .button, parentId: "top-nav", name: "Search"))
                    isShowingSearch.wrappedValue = true
                }) {
                    SwiftUI.Image(systemName: "magnifyingglass")
                        .fontWeight(.light)
                        .frame(width: 24, height: 24)
                }
                .foregroundColor(Color.gray)
                .fullScreenCover(isPresented: isShowingSearch) { SearchScreen() }
            }
        }
    }
}
