import SwiftUI
import Kingfisher
import Amplify

struct CommunityFeedItemActions: View {
    @Binding var item: CommunityItem
    @Binding var selectedCommentForReply: CommunityItem?
    var navigateToEntity: () -> Void
    var isReply: Bool
    
    @Environment(MediaPlayerModel.self) private var player
    @Environment(CommunityFeedListViewModel.self) private var viewModel
    
    init(
        item: Binding<CommunityItem>,
        navigateToEntity: @escaping () -> Void,
        selectedCommentForReply: Binding<CommunityItem?> = .constant(nil),
        isReply: Bool = false
    ) {
        self._item = item
        self._selectedCommentForReply = selectedCommentForReply
        self.navigateToEntity = navigateToEntity
        self.isReply = isReply
    }
    
    var body: some View {
        HStack(alignment: .center) {
            Spacer()
            
            CommunityFeedLike(item: item)
            
            Spacer()
            
            NavigationLink(destination:  CommunityFeedItemDetail(item: $item)
                .environment(player)
                .environment(viewModel)
            ){
                HStack(alignment: .center) {
                    Image(systemName: "bubble.left")
                        .imageScale(.medium)
                    let count = (item.commentsCount ?? 0)
                    Text(count > 0 ? "\(count) Comment\(count > 1 ? "s" : "")" : "Comment")
                        .typography(.caption)
                    
                }
                
            }
            .foregroundStyle(.textSecondary)
            .buttonStyle(.borderless)
            .disabled(isReply)
            
            Spacer()
            
            if item.entityInfo?.entityType != "FEATURED_VIDEO" {
                Button(action: {
                    navigateToEntity()
                }) {
                    HStack(alignment: .center){
                        if let entity = item.entityInfo {
                            switch( entity.entityType){
                            case "CHALLENGE", "CHALLENGE_TASK_ITEM", "CHALLENGE_TASK_JOURNAL", "CHALLENGE_TASK_SHARE" :
                                Image(systemName: "trophy")
                                    .imageScale(.medium)
                                Text("Join Challenge")
                                    .typography(.caption)
                            case "DAILYFIRE":
                                Image(systemName: "square.and.arrow.up")
                                    .imageScale(.medium)
                                Text("Open Daily Fire")
                                    .typography(.caption)
                            default:
                                Image(systemName: "play.circle")
                                    .imageScale(.medium)
                                Text("Play")
                                    .typography(.caption)
                            }
                        }
                    }
                    .foregroundStyle(viewModel.isNavigating ? Color.gray.opacity(0.5) : .textSecondary)
                    .buttonStyle(.borderless)
                }
                .disabled(viewModel.isNavigating)
                    
                Spacer()
            }
        }
    }
}

