import SwiftUI

struct CommentLikeView: View {
    let comment: CommentItem
    @State var lastLikeTap: Date? = nil
    @State var commentLike: CommentLike? = nil
    @Environment(CommentListViewModel.self) private var model
    @State private var isProcessing = false

   

    var body: some View {
        Button(action: handleLike) {
            HStack {
                SwiftUI.Image(systemName: commentLike != nil ? "heart.fill" : "heart")
                    .foregroundStyle(.orange)
                    .fontWeight(.light)
                    .frame(width: 12, height: 12)
                Text("\(comment.likesCount ?? 0)")
                    .typography(.captionSemibold)
                    .foregroundStyle(.textSecondary)
            }
            .frame(minWidth: 36, minHeight: 36)
            .contentShape(Rectangle())
        }
        .disabled(isProcessing)
        .onFirstAppear {
            Task {
                if let response = await GrowthDayAPI.query(request: .listCommentLikeByCommentIdAndUserProfileId(commentId: comment.id, userProfileId: model.selfPublicProfileId)) {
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
                await model.unlike(id: id, comment: comment)
                commentLike = nil
            } else {
                let response = await model.like(comment: comment)
                commentLike = response
            }
        }
    }
}
