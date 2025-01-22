import SwiftUI
import SwiftData
import Amplify

struct DashboardScreen: View {
    @Environment(MainTabNavigator.self) private var mainTabNavigator
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(UserProfileViewModel.self) var userProfileViewModel
    @Environment(GrowthLoop.self) private var growthLoop
    @Environment(Streaks.self) private var streaks
    @Environment(MediaPlayerModel.self) private var player
    @Environment(\.modelContext) private var modelContext
    @Query private var dashboardCards: [DashboardCardItemModel]
    @Query private var dashboardProgressItems: [DashboardProgressItemModel]
    @State var dashboardScreenModel = DashboardScreenModel()
    @State private var isShowingSearch = false
    @State private var isShowingBrendonAI = false
    @State private var isRefetching = false
    @State private var backgroundOpacity: Double = 1
    @State private var scrollViewProxy: ScrollViewProxy?
    @Environment(\.scenePhase) var scenePhase
    
    let columns = [
        GridItem(.fixed(20), spacing: 16),
        GridItem(.flexible())
    ]
    
    var body: some View {
        @Bindable var growthLoopBinding: GrowthLoop = growthLoop
        
        GeometryReader { proxy in
            ScrollView {
                LazyVStack {
                    Spacer(minLength: proxy.safeAreaInsets.top + 24)
                    if isRefetching {
                        ProgressView()
                    }
                    ScrollViewReader { _scrollViewProxy in
                        HeroCarousel()
                        Spacer(minLength: 24)
                            .id("spacer")
                        
                        VStack(alignment: .leading) {
                            HStack {
                                Text("Your Daily Growth Streak")
                                    .typography(.heading4)
                                Spacer()
                            }
                            .padding(.horizontal, 16)
                            DashboardStreakCard()
                        }
                        .onAppear {
                            scrollViewProxy = _scrollViewProxy
                        }
                        
                        Spacer(minLength: 24)
                        
                        LazyVGrid(columns: columns) {
                            
                            /// Daily Fire
                            StreakIndicator(
                                status: $growthLoopBinding.completionStatus[.dailyFire]
                            )
                            DailyFirePlayer(dailyFire: $dashboardScreenModel.dailyFire)
                                .padding(.bottom, 20)
                                .frame(minHeight: 220)
                            
                            /// Journal Prompt
                            StreakIndicator(status: $growthLoopBinding.completionStatus[.morningMindset])
                            MindsetJournalCard(status: growthLoop.completionStatus[.morningMindset])
                            
                            /// Checklist
                            StreakIndicator(status: $growthLoopBinding.completionStatus[.checklist])
                            ChecklistCard()
                                .padding(.bottom, 20)
                            
                            /// Featured Vid
                            if let featuredVideo = dashboardScreenModel.featuredVideo {
                                StreakIndicator(
                                    status: $growthLoopBinding.completionStatus[.featuredVideo]
                                )
                                FeaturedVideoCard(featuredVideo: featuredVideo)
                                    .frame(minHeight: 140)
                            }
                            
                            /// Evening Reflection
                            StreakIndicator(status: $growthLoopBinding.completionStatus[.evening])
                            EveningReflectionCard(status: growthLoop.completionStatus[.evening])
                                .frame(minHeight: 112)
                            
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
            }
            .trackScrolling(for: "dashboardList")
            .background {
                DashboardBackgroundImage(backgroundOpacity: $backgroundOpacity)
            }
            .scrollIndicators(.hidden)
            .ignoresSafeArea(edges: .top)
            .onChange(of: dashboardProgressItems) {
                if dashboardProgressItems.count < 6 {
                    growthLoop.dashboardProgressItems = dashboardProgressItems
                    growthLoop.syncCompletionStatus()
                }
            }
            .fullScreenCover(isPresented: $growthLoopBinding.isShowingCompletionAlert) {
                NavigationStack {
                    GrowthLoopCompletionScreen()
                }
            }
            .onChange(of: dashboardCards) {
                growthLoop.setDashboardCards(dashboardCards)
                dashboardScreenModel.fetchDashboardMedia(dashboardCards)
                growthLoop.syncCompletionStatus()
            }
            .onChange(of: growthLoop.isShowingCompletionAlert) {
                if growthLoop.isShowingCompletionAlert {
                    Task {
                        streaks.addOptimisticStreak()
                        await streaks.updateStreaks()
                        streaks.updateWeeklyStreakStatus()
                        await GrowthCoinModel.createTransaction(
                            coinsAdded: 5,
                            source: .dashboard,
                            sourceEvent: .growthLoopCompleted,
                            validator: .oncePerDay
                        )
                        growthLoop.trackStreakProgress(streakCount: streaks.activeCount)
                    }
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
            .onChange(of: scenePhase) { newPhase in
                if newPhase == .active {
                    scrollViewProxy?.scrollTo("spacer", anchor: .center)
                    syncDashboard(force: true)
                }
            }
            .refreshable {
                syncDashboard(force: true)
            }
            .onAppear {
                syncDashboard()
            }
            .onOpenURL(perform: handleDeepLink)
            .track("Dashboard")
        }
    }
    
    private func handleDeepLink(url: URL) {
        guard let action = url.host() else { return }
        guard DeepLinks.allCases.contains(where: { $0.rawValue == action }) else { return }
        
        mainTabNavigator.selectedTab = .home
        
        DispatchQueue.main.asyncAfter(deadline: .now() + 1) {
            withAnimation {
                scrollViewProxy?.scrollTo(action, anchor: .center)
            }
        }
    }
    
    private func syncDashboard(force: Bool = false)  {
        Task{
            isRefetching = true
            defer { isRefetching = false }
            
            let today = Date()
            guard let cardCurrentDate = dashboardCards.first?.createdAt else { return }
            
            if !Calendar.current.isDate(today, equalTo: cardCurrentDate, toGranularity: .day) {
                await growthLoop.syncDashboardCards()
                await growthLoop.syncDashboardProgress()
                await streaks.updateStreaks()
                streaks.updateWeeklyStreakStatus()
                return
            }
            if force{
                await growthLoop.syncDashboardProgress()
                await streaks.updateStreaks()
                streaks.updateWeeklyStreakStatus()
            }
        }
    }
    
}

#Preview {
    DashboardScreen()
        .environment(AuthSessionModel())
        .environment(UserProfileViewModel())
}

