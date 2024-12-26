import SwiftUI
import Amplify

struct ChallengeScreen: View {
    var challengeId: String
    var challengeProgress: ChallengeProgress?

    @State private var viewModel = ChallengeViewModel()
    @Environment(\.dismiss) private var dismiss: DismissAction
    @Environment(GrowthCoinSnackbar.self) private var growthCoinSnackBar

    let tabBarItems = [
        TabBarItem(text: "Introduction"),
        TabBarItem(text: "Tasks")
    ]

    var body: some View {
        VStack {
            TabBar(
                selectedTab: $viewModel.selectedTab,
                tabBarItems: tabBarItems
            )
            .tint(.blue)

            if viewModel.isLoading {
                ProgressView()
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
            } else if let challenge = viewModel.challenge {
                ZStack(alignment: .bottom) {
                    TabView(selection: $viewModel.selectedTab) {
                        ChallengeIntroductionView()
                            .tag(tabBarItems[0])
                        ChallengeTasksView()
                            .tag(tabBarItems[1])
                    }
                    .tabViewStyle(.page(indexDisplayMode: .never))
                    .padding(.bottom, 60)

                    ChallengeBottomBar()
                    .padding(.bottom, 16)
                }
                .onChange(of: viewModel.growthCoin?.coinsAdded) { coinsAdded in
                    if let coinsAdded {
                        growthCoinSnackBar.title = "Tasks Completed!"
                        growthCoinSnackBar.transaction = viewModel.growthCoin
                        viewModel.growthCoin?.coinsAdded = 0
                    }
                }
            }
            Spacer()
        }
        .edgesIgnoringSafeArea( .bottom)
        .ignoresSafeArea(.keyboard)
        .task {
            await viewModel.loadChallenge(challengeId: challengeId, initialProgress: challengeProgress)
        }
        .toolbar {
            Toolbars.challengeToolbar(
                viewModel.challenge?.title ?? "Challenge",
                shareUrl: viewModel.challenge?.shareUrl,
                dismiss: dismiss
            )
        }
        .environment(viewModel)
    }
}
