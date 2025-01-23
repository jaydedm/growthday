import SwiftUI
import Kingfisher
import Amplify

struct CommunityFeedItemDetail: View {
    @Binding var item: CommunityItem
    @Environment(MediaPlayerModel.self) private var player
    @Environment(CommunityFeedListViewModel.self) var viewModel
    @FocusState private var focusedField: MediaActionsTextInputs?
    
    @State var onCommentUpdateSubscription: AmplifyAsyncThrowingSequence<GraphQLSubscriptionEvent<CommentItem>>?
    @State var onCommentUpdateSubscriptionState: SubscriptionConnectionState = .disconnected
    
    
    var body: some View {
        VStack(alignment: .leading, spacing: 0){
            VStack(alignment: .leading, spacing: 0){
                CommunityFeedCardHeader(item: $item)
                    .padding(.bottom, 16)
                if focusedField != .comments{
                    ScrollView(showsIndicators: false){
                        VStack(alignment: .leading){
                            CommunityFeedEntityDetails(item: item, navigateToEntity: {
                                Task { await viewModel.navigateToEntity(entityId: item.entityInfo?.entityId, player: player)
                                }
                            })
                            CommunityFeedComment(item: item, lineLimit: nil)
                        }
                        
                    }
                    VStack{
                        Divider()
                        CommunityFeedItemActions(item: $item, navigateToEntity:  {
                            Task { await viewModel.navigateToEntity(entityId: item.entityInfo?.entityId, player: player
                            )
                            }
                        }, isReply: true)
                        Divider()
                    }
                }else{
                    CommunityFeedComment(item: item, lineLimit: nil)
                }
            }
            .padding(.horizontal, 16)
            
            
            CommentReplyScreen(
                parentId: item.id,
                threadId: item.parentId,
                parentType: .comment,
                showImagePicker: false,
                showTitle: false,
                focusedField: $focusedField,
                topPadding: 0
            )
            .padding(.leading, focusedField == .comments ? 20 : 0)
            .onTapGesture {
                focusedField = .none
            }
            
        }
        .onFirstAppear {
            subscribeToCommentUpdateEvents()
        }
        .onDisappear{
            onCommentUpdateSubscription?.cancel()
        }
        .navigationTitle(item.entityInfo?.title ?? "")
        .toolbar(.hidden, for: .tabBar)
        
    }
    
    
    func subscribeToCommentUpdateEvents() {
        guard !item.commentId.isEmpty else {
            return
        }
        
        if onCommentUpdateSubscriptionState != .disconnected { return }
        
        Task {
            onCommentUpdateSubscription = await GrowthDayAPI.subscribe(
                request: .onCommentUpdateSubscriptionById(id:  item.commentId )
            )
            
            if let onCommentUpdateSubscription {
                for try await subscriptionEvent in onCommentUpdateSubscription {
                    handleCommentUpdationEvent(subscriptionEvent)
                }
            }
        }
    }
    
    private func handleCommentUpdationEvent(_ event: GraphQLSubscriptionEvent<CommentItem>) {
        switch event {
        case .data(let result):
            switch result {
            case .success(let comment):
                $item.content.wrappedValue = comment.content
                $item.likesCount.wrappedValue  = comment.likesCount
                $item.commentsCount.wrappedValue  = comment.commentsCount
            default:
                break
            }
        default:
            break
        }
    }
    
}

