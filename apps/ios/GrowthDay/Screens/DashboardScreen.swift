import SwiftUI

struct DashboardScreen: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(HomeNavigation.self) private var homeNavigation
    @State var dashboardScreenModel = DashboardScreenModel()
    
    var body: some View {
        ScrollView {
            Spacer(minLength: 12)
            
            if let dailyFire = dashboardScreenModel.dailyFire {
                DailyFirePlayer(dailyFire: dailyFire)
            }
            
            Spacer(minLength: 24)
            
            if let featuredVideo = dashboardScreenModel.featuredVideo {
                DashboardCard {
                    FeaturedVideoCard(featuredVideo: featuredVideo)
                }
            }
            
            Spacer(minLength: 24)
            
            NavigationLink(destination: { LifeScoresScreen() }) {
                DashboardCard {
                    HStack() {
                        VStack() {
                            Text("Score your day & capture gratitude")
                                .frame(maxWidth: 150)
                                .typography(.heading5)
                                .foregroundStyle(.textPrimary)
                            Spacer()
                        }
                        Spacer()
                    }
                }
            }
        }
        .padding([.leading, .trailing], 24)
        .background(.neutral50)
        .toolbar { Toolbars.dashboardToolbar(homeNavigation) }
    }
}

#Preview {
    DashboardScreen().environment(AuthSessionModel()).environment(HomeNavigation())
}

