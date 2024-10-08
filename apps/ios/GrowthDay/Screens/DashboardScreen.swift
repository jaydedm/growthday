import SwiftUI

struct DashboardScreen: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(UserProfileViewModel.self) var userProfileViewModel
    @State var dashboardScreenModel = DashboardScreenModel()
    @State private var isShowingSearch = false
    @State private var isShowingBrendonAI = false
    @State private var backgroundOpacity: Double = 0
    
    var body: some View {
        GeometryReader { proxy in
            ScrollView {
                ScrollViewReader { _ in
                    Spacer(minLength: proxy.safeAreaInsets.top + 24)
                    
                    if let dailyFire = dashboardScreenModel.dailyFire {
                        DailyFirePlayer(dailyFire: dailyFire)
                        
                        Spacer(minLength: 24)
                    }
                    
                    if let featuredVideo = dashboardScreenModel.featuredVideo {
                        DashboardCardView {
                            FeaturedVideoCard(featuredVideo: featuredVideo)
                        }
                        
                        Spacer(minLength: 24)
                    }
                    
                    
                    NavigationLink(value: HomeStackNavigationPath.lifeScores) {
                        DashboardCardView {
                            HStack {
                                VStack {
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
                .onScrolled(coordinateSpace: "dashboardList") {
                    backgroundOpacity = AnimationUtils.linearInterpolation(input: $0, inputRange: (0, 150), outputRange: (1, 0))
                }
            }
            .trackScrolling(for: "dashboardList")
            .background {
                DashboardBackgroundImage()
                    .opacity(backgroundOpacity)
            }
            .scrollIndicators(.hidden)
            .ignoresSafeArea(edges: .top)
            .padding(.horizontal, 20)
            .toolbar {
                Toolbars.dashboardToolbar(
                    fullName: userProfileViewModel.userProfile?.displayName,
                    isShowingBrendonAI: $isShowingBrendonAI
                )
            }
            .toolbarBackground(.white)
        }
    }
}


#Preview {
    DashboardScreen()
        .environment(AuthSessionModel())
        .environment(UserProfileViewModel())
}

