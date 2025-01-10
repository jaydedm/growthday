import SwiftUI
import Kingfisher
import Amplify

struct CommunityFeedCard: View {
    @Binding var item: CommunityItem
    @Environment(MediaPlayerModel.self) private var player
    @Environment(CommunityFeedListViewModel.self) var viewModel
    @State var selectedCommentForReply: CommunityItem?
    
    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            CommunityFeedCardHeader(item: $item)
                .padding(.horizontal)
            
            CommunityFeedEntityDetails(item: item, navigateToEntity: {
                Task {
                    await viewModel.navigateToEntity(entityId: item.entityInfo?.entityId, player: player)
                }
            })
            .padding(.horizontal)
            
            VStack(alignment: .leading) {
                CommunityFeedComment(item: item, lineLimit: 4)
                    .padding(.horizontal)
                    .padding(.bottom, 2)
                
                NavigationLink(destination:  CommunityFeedItemDetail(item: $item)
                    .environment(player)
                    .environment(viewModel)
                ){
                    Text("See More")
                        .typography(.caption)
                        .foregroundStyle(.blue)
                }
                .padding(.horizontal)
            }
            VStack {
                Divider()
                    .padding(.bottom, 4)
                
                CommunityFeedItemActions(
                    item: $item,
                    navigateToEntity: {
                        Task {
                            await viewModel.navigateToEntity(entityId: item.entityInfo?.entityId, player: player)
                        }
                    },
                    selectedCommentForReply: $selectedCommentForReply
                )
            }
        }
        .padding(.vertical)
        .background(.elevation1)
        .clipShape(RoundedRectangle(cornerRadius: 8))
    }
}

