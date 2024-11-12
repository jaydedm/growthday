import SwiftUI
import SwiftData
import Amplify

struct DashboardScreen: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(UserProfileViewModel.self) var userProfileViewModel
    @Environment(GrowthLoop.self) private var growthLoop
    @Environment(MediaPlayerModel.self) private var player
    @Environment(\.modelContext) private var modelContext
    @Query private var dashboardCards: [DashboardCardItemModel]
    @Query private var dashboardProgressItems: [DashboardProgressItemModel]
    @State var dashboardScreenModel = DashboardScreenModel()
    @State private var isShowingSearch = false
    @State private var isShowingBrendonAI = false
    @State private var backgroundOpacity: Double = 1
    
    let columns = [
        GridItem(.fixed(20), spacing: 16),
        GridItem(.flexible())
    ]
    
    var body: some View {
        @Bindable var growthLoopBinding: GrowthLoop = growthLoop
        
        GeometryReader { proxy in
            ScrollView {
                Spacer(minLength: proxy.safeAreaInsets.top + 24)
                
                ScrollViewReader { _ in
                    HeroCarousel()
                    Spacer(minLength: 24)
                    
                    VStack {
                        HStack {
                            Text("Your Daily Growth Streak")
                                .typography(.heading4)
                            Spacer()
                        }
                        .padding(.horizontal, 16)
                        DashboardStreakCard()
                    }
                    Spacer(minLength: 24)
                    
                    LazyVGrid(columns: columns) {
                        
                        /// Daily Fire
                        StreakIndicator(
                            dots: 21,
                            status: growthLoop.completionStatus[.dailyFire]
                        )
                        DailyFirePlayer(dailyFire: $dashboardScreenModel.dailyFire)
                            .padding(.bottom, 20)
                        
                        /// Journal Prompt
                        StreakIndicator(dots: 16, status: growthLoop.completionStatus[.morningMindset])
                        MindsetJournalCard(status: growthLoop.completionStatus[.morningMindset])
                        
                        /// Checklist
                        StreakIndicator(dots: 24, status: growthLoop.completionStatus[.checklist])
                        ChecklistCard()
                            .padding(.bottom, 20)
                        
                        /// Featured Vid
                        if let featuredVideo = dashboardScreenModel.featuredVideo {
                            StreakIndicator(
                                dots: 13,
                                status: growthLoop.completionStatus[.featuredVideo]
                            )
                            FeaturedVideoCard(featuredVideo: featuredVideo)
                        }
                        
                        /// Evening Reflection
                        StreakIndicator(dots: 10, status: growthLoop.completionStatus[.evening])
                        EveningReflectionCard(status: growthLoop.completionStatus[.evening])
                    }
                    .padding(.horizontal, 16)
                    .padding(.bottom, 20)
                    .frame(width: UIScreen.main.bounds.width)
                    
                    LeaderboardCard()
                        .padding(.horizontal, 16)
                    
                    Spacer(minLength: 32)
                }
                .onScrolled(coordinateSpace: "dashboardList") {
                    backgroundOpacity = AnimationUtils
                        .linearInterpolation(
                            input: $0,
                            inputRange: (0, 150),
                            outputRange: (1, 0)
                        )
                }
            }
            .trackScrolling(for: "dashboardList")
            .background {
                DashboardBackgroundImage()
                    .opacity(backgroundOpacity)
            }
            .scrollIndicators(.hidden)
            .ignoresSafeArea(edges: .top)
            .onChange(of: dashboardProgressItems) {
                Task {
                    growthLoop.dashboardProgressItems = dashboardProgressItems
                    await growthLoop.syncCompletionStatus()
                }
            }
            .onChange(of: dashboardCards) {
                Task {
                    growthLoop.dashboardCards = dashboardCards
                    dashboardScreenModel.fetchDashboardMedia(dashboardCards)
                    await growthLoop.syncCompletionStatus()
                }
            }
            .toolbar {
                Toolbars.dashboardToolbar(
                    fullName: userProfileViewModel.userProfile?.displayName,
                    isShowingBrendonAI: $isShowingBrendonAI
                )
            }
            .toolbarBackground(.neutral50)
            .onFirstAppear {
                Task {
                    await growthLoop.configure(modelContext, player: player)
                }
            }
        }
    }
}


#Preview {
    DashboardScreen()
        .environment(AuthSessionModel())
        .environment(UserProfileViewModel())
}

