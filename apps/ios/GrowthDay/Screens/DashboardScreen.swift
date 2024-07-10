import SwiftUI

struct DashboardScreen: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(HomeNavigation.self) private var homeNavigation
    @State var dashboardScreenModel = DashboardScreenModel()
    
    
    func handleSearchNavigation() {
        Analytics.track(event: Click(id: "search", type: .button, parentId: "top-nav", name: "Search"))
        homeNavigation.navigate(.search)
    }
    
    var body: some View {
        ScrollView {
            Spacer(minLength: 12)
            if let dailyFire = dashboardScreenModel.dailyFire {
                DailyFirePlayer(dailyFire: dailyFire)
                    .padding([.leading, .trailing], 12)
            }
            Spacer(minLength: 16)
            if let featuredVideo = dashboardScreenModel.featuredVideo {
                FeaturedVideoCard(featuredVideo: featuredVideo)
                    .padding([.leading, .trailing], 12)
            }
            Spacer()
        }
        .background(.neutral100)
        .toolbar {
            ToolbarItem(placement: .navigationBarLeading) {
                Button(action: { homeNavigation.navigate(.profile) }) {
                    HStack {
                        SwiftUI.Image(systemName: "person.crop.circle")
                            .fontWeight(.light)
                            .frame(width: 24, height: 24)
                        Text("Hello, Striver!")
                    }
                }
                .foregroundColor(Color.gray)
            }
            
            ToolbarItem(placement: .navigationBarTrailing) {
                HStack {
                    Button( action: { homeNavigation.navigate(.brendonAI) }) {
                        SwiftUI.Image("BrendonAI")
                            .resizable()
                            .aspectRatio(contentMode: .fit)
                            .frame(height: 24)
                    }
                    .foregroundColor(Color.gray)
                    Button(action: { homeNavigation.navigate(.notifications) }) {
                        SwiftUI.Image(systemName: "bell")
                            .fontWeight(.light)
                            .frame(width: 24, height: 24)
                    }
                    .foregroundColor(Color.gray)
                    Button(action: handleSearchNavigation) {
                        SwiftUI.Image(systemName: "magnifyingglass")
                            .fontWeight(.light)
                            .frame(width: 24, height: 24)
                    }
                    .foregroundColor(Color.gray)
                }
            }
        }
        .toolbarBackground(.neutral50, for: .navigationBar)
        .toolbarBackground(.visible, for: .navigationBar)
    }
}

#Preview {
    DashboardScreen().environment(AuthSessionModel()).environment(HomeNavigation())
}

