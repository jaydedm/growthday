import SwiftUI

struct CommunityFeedLike: View {
    let item: CommunityItem
    @State var lastLikeTap: Date?
    @State var commentLike: CommentLike?
    @Environment(CommunityFeedListViewModel.self) var model
    @State private var isProcessing = false

    var body: some View {
        Button(action: handleLike) {
            HStack(alignment: .center) {
                Image(systemName: commentLike != nil ? "heart.fill" : "heart")
                    .foregroundStyle(.orange)
                    .fontWeight(.light)
                    .imageScale(.medium)

                likeText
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
    
    @ViewBuilder
    var likeText: some View {
        let count = item.likesCount ?? 0
        let content = count == 1 ? "Like" : "Likes"
        
        Text(content)
            .foregroundStyle(.textSecondary)
            .typography(.caption)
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
