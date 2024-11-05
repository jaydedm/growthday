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
        GeometryReader { proxy in
            ScrollView {
                Spacer(minLength: proxy.safeAreaInsets.top + 24)
                
                ScrollViewReader { _ in
                    HeroCarousel()
                    Spacer(minLength: 24)
                    
                    LazyVGrid(columns: columns) {
                        
                        /// Daily Fire
                        if let dailyFire = dashboardScreenModel.dailyFire {
                            StreakIndicator(
                                dots: 21,
                                status: growthLoop.completionStatus[.dailyFire]
                            )
                            DailyFirePlayer(dailyFire: dailyFire)
                                .padding(.bottom, 20)
                        }
                        
                        /// Journal Prompt
                        StreakIndicator(dots: 13, status: growthLoop.completionStatus[.journal])
                        MindsetJournalCard()
                        
                        /// Checklist
                        StreakIndicator(dots: 12, status: growthLoop.completionStatus[.checklist])
                        ChecklistCard()
                        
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
                        EveningReflectionCard()
                    }
                    .padding(.horizontal, 16)
                    .frame(width: UIScreen.main.bounds.width)
                    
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
                growthLoop.dashboardProgressItems = dashboardProgressItems
                Task {
                    await growthLoop.syncCompletionStatus()
                }
            }
            .onChange(of: dashboardCards) {
                growthLoop.dashboardCards = dashboardCards
                dashboardScreenModel.fetchDailyFire(dashboardCards)
                Task {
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
            .task {
                await dashboardScreenModel.fetchFeaturedVideo()
                await growthLoop.configure(modelContext, player: player)
            }
        }
    }
}


#Preview {
    DashboardScreen()
        .environment(AuthSessionModel())
        .environment(UserProfileViewModel())
}

