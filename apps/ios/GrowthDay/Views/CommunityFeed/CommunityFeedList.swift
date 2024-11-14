import SwiftUI
import Amplify

struct CommunityFeedList: View {
    @State private var viewModel = CommunityFeedListViewModel()
    @Environment(UserProfileViewModel.self) var userProfileViewModel

    
    var body: some View {
        ScrollView(showsIndicators: false) {
                LazyVStack(alignment: .leading, spacing: 0) {
                    if viewModel.isLoading {
                        loadingState
                    } else if viewModel.communityItem.isEmpty {
                        emptyState
                    } else {
                        ForEach($viewModel.communityItem) { $item in
                            VStack(spacing: 0) {
                                CommunityFeedCard(item: $item)
                                    .padding(.bottom, 8)
                                    .onAppear {
                                        if let lastItemId = viewModel.communityItem.last?.commentId, lastItemId == $item.commentId.wrappedValue {
                                            Task {
                                                await viewModel.loadCommunityItems()
                                            }
                                        }
                                    }
                            }
                            .padding(.top, 4)
                        }
                        if viewModel.isLoadingMore {
                            loadingState
                        }
                    }
                }
            }
            .onFirstAppear  {
                if let publicProfileId = userProfileViewModel.userProfile?.publicProfileId {
                    Task {
                        await viewModel.search(selfPublicProfileId: publicProfileId)
                    }
                }
            }
            .refreshable {
                if let publicProfileId = userProfileViewModel.userProfile?.publicProfileId {
                    await viewModel.search(selfPublicProfileId: publicProfileId)
                }
            }
            .background(.neutral50)
            .environment(viewModel)
        
    }
    
    @ViewBuilder
    private var loadingState: some View {
        VStack(alignment: .leading, spacing: 16) {
            ForEach(0..<3) { _ in
                VStack(alignment: .leading, spacing: 12) {
                    HStack(spacing: 4) {
                            SkeletonView(color: .neutral200)
                                .frame(width: 36, height: 36)
                                .clipShape(Circle())
                            SkeletonView(color: .neutral200)
                                .padding(.leading, 4)
                                .frame(width: 120, height: 16)
                           

                    }

                    SkeletonView(color: .neutral200)
                        .frame(width: UIScreen.main.bounds.width - 40, height: 100)
                        .cornerRadius(12)

                    SkeletonView(color: .neutral200)
                        .frame(width: UIScreen.main.bounds.width - 60, height: 16)
                        .padding(.vertical, 16)
                    
                    HStack(spacing: 20) {
                        SkeletonView(color: .neutral200)
                            .frame(width: 60, height: 12)
                        Spacer()
                        SkeletonView(color: .neutral200)
                            .frame(width: 60, height: 12)
                        Spacer()
                        SkeletonView(color: .neutral200)
                            .frame(width: 60, height: 12)
                    }
                }
                .padding(12)
                .background(Color(UIColor.systemBackground))
            }
        }
        .padding(.top, 4)
    }
    
    @ViewBuilder
    private var emptyState: some View {
        VStack(alignment: .center, spacing: 8) {
            Text("No feed")
                .typography(.subHeading1)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical)
    }
    
    
}

