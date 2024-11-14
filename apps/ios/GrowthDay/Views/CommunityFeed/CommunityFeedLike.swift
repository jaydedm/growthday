import SwiftUI

struct CommunityFeedLike: View {
    let item: CommunityItem
    @State var lastLikeTap: Date? = nil
    @State var commentLike: CommentLike? = nil
    @Environment(CommunityFeedListViewModel.self) var model
    @State private var isProcessing = false

   

    var body: some View {
        Button(action: handleLike) {
            HStack(alignment: .center) {
                Image(systemName: commentLike != nil ? "heart.fill" : "heart")
                    .foregroundStyle(.orange)
                    .fontWeight(.light)
                    .imageScale(.medium)
               
                let count = (item.likesCount ?? 0)
                Text(count > 0 ? "\(count) Like\(count > 1 ? "s" : "")" : "Like")
                    .foregroundStyle(.textSecondary)
                    .typography(.caption)
             
            }
            .frame(minWidth: 36, minHeight: 36)
            .contentShape(Rectangle())
        }
        .buttonStyle(.borderless)
        .disabled(isProcessing)
        .onAppear {
            Task {
                if let response = await GrowthDayAPI.query(request: .listCommentLikeByCommentIdAndUserProfileId(commentId: item.id, userProfileId: model.selfPublicProfileId)) {
                    commentLike = response.items.first
                }
            }
        }
    }
    
    private func handleLike() {
        guard !isProcessing else { return }
        isProcessing = true
        
        Task {
            defer { isProcessing = false }
            
            if let id = commentLike?.id {
                await model.unlike(id: id, item: item)
                commentLike = nil
            } else {
                let response = await model.like(item: item)
                commentLike = response
            }
        }
    }
}
