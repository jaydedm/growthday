import SwiftUI
import Amplify

struct ChallengeViewAllScreen: View {
    @State private var viewModel = ChallengeListViewModel()
    @State var challengeTabs: [any Filterable] = ChallengeListTabs.allCases
    let width = UIScreen.main.bounds.width - 32
    
    var body: some View {
        ScrollView(showsIndicators: false) {
            LazyVStack(alignment: .leading) {
                headerSection
                FilterBar(selectedItem: $viewModel.selectedTab, filterItems: $challengeTabs)
                    .padding(.bottom, 16)
                
                contentSection
            }
            .padding()
        }
        .refreshable {
            await viewModel.loadChallenges()
        }
        .background(Color.neutral50)
        .onAppear {
            Task {
                await viewModel.loadChallenges()
            }
        }
        .navigationTitle("Challenges")
        .track("Challenges View All")
    }
    
    @ViewBuilder
    private var headerSection: some View {
        VStack(spacing: 12) {
            Text("Supercharge your growth with our challenges!")
                .typography(.heading3)
                .multilineTextAlignment(.center)
                .padding(.bottom, 12)
            
            Text("Challenges are a great way to build healthy habits. Take part with the community and earn rewards when you stay on track!")
                .typography(.body)
                .foregroundColor(.textSecondary)
                .multilineTextAlignment(.center)
                .padding(.horizontal)
                .padding(.bottom, 16)
        }
    }
    
    @ViewBuilder
    private var contentSection: some View {
        if viewModel.isLoading {
            loadingState
        } else if viewModel.challengeItems.isEmpty {
            emptyState
        } else {
            challengeList
        }
    }
    
    @ViewBuilder
    private var loadingState: some View {
        VStack(alignment: .center, spacing: 10) {
            ForEach(0..<3) { _ in
                SkeletonView(color: .neutral200)
                    .frame(width: width, height: width * 0.5625)
                    .cornerRadius(8)
                    .padding(.bottom, 12)
            }
        }
    }
    
    @ViewBuilder
    private var emptyState: some View {
        VStack(alignment: .center, spacing: 8) {
            if viewModel.selectedTab as! ChallengeListTabs == ChallengeListTabs.completed {
                Text("No Completed Challenges")
                    .typography(.subHeading1)
                Text("Finish a challenge to see your accomplishments here!")
                    .typography(.body)
                    .foregroundColor(.textSecondary)
            } else {
                Text("No challenges found")
                    .typography(.subHeading1)
            }
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical)
    }
    
    @ViewBuilder
    private var challengeList: some View {
        ForEach(Array(viewModel.challengeItems.enumerated()), id: \.element.id) { index, item in
            ChallengeCardWithProgress(challenge: item.challenge, progress: item.progress)
                .onAppear {
                    if index == viewModel.challengeItems.count - 2 && viewModel.hasNextPage {
                        Task {
                            await viewModel.fetchNextPage()
                        }
                    }
                }
                .padding(.bottom, 8)
        }
    }
}

enum ChallengeListTabs: Filterable, CaseIterable {
    case all, completed
    
    var text: String {
        switch self {
        case .all:
            return "All Challenges"
        case .completed:
            return "Completed"
        }
    }
    
    var iconName: String? {
        return nil
    }
}
