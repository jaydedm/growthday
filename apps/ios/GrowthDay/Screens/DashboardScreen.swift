import SwiftUI

struct DashboardScreen: View {
    @Environment(AuthSessionModel.self) private var authSession
    @State var dashboardScreenModel = DashboardScreenModel()
    @State private var isShowingSearch = false
    @State private var isShowingBrendonAI = false
    
    var body: some View {
        ScrollView {
            Spacer(minLength: 12)
            
            if let dailyFire = dashboardScreenModel.dailyFire {
                DailyFirePlayer(dailyFire: dailyFire)
            }
            
            Spacer(minLength: 24)
            
            if let featuredVideo = dashboardScreenModel.featuredVideo {
                DashboardCardView {
                    FeaturedVideoCard(featuredVideo: featuredVideo)
                }
            }
            
            Spacer(minLength: 24)
            
            
            NavigationLink(value: HomeStackNavigationPath.lifeScores) {
                DashboardCardView {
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
        .toolbar { Toolbars.dashboardToolbar(isShowingSearch: $isShowingSearch, isShowingBrendonAI: $isShowingBrendonAI) }
    }
}

#Preview {
    DashboardScreen().environment(AuthSessionModel())
}

