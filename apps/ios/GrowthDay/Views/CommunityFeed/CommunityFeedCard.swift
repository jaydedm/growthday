import SwiftUI
import Kingfisher
import Amplify

struct CommunityFeedCard: View {
    @Binding var item: CommunityItem
    @Environment(MediaPlayerModel.self) private var player
    @Environment(CommunityFeedListViewModel.self) var viewModel
    @State var selectedCommentForReply: CommunityItem?
    
    var body: some View {
        VStack(alignment: .leading, spacing: 16){
            CommunityFeedCardHeader(item: $item)
            CommunityFeedEntityDetails(item: item, navigateToEntity: {
                Task { await viewModel.navigateToEntity(entityId: item.entityInfo?.entityId, player: player)
                }
            })
            CommunityFeedComment(item: item, lineLimit: 4)
            VStack{
                Divider()
                CommunityFeedItemActions(item: $item, navigateToEntity:  {
                    Task { await viewModel.navigateToEntity(entityId: item.entityInfo?.entityId, player: player)
                    }
                }, selectedCommentForReply: $selectedCommentForReply)
            }
        
        }
        .padding(12)
        .background(Color(UIColor.systemBackground))

    }
    
    
    
}

