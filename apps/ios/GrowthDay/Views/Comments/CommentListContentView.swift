import SwiftUI
import Amplify

struct CommentListContentView: View {
    @Environment(CommentListViewModel.self) var commentModel
    
    let parentComment: CommentItem?
    let showImagePicker: Bool
    let openReplyInSheet: Bool
    
    @Binding var selectedCommentForReply: CommentItem?
    @Binding var selectedCommentForEdit: CommentItem?
    @Binding var editedCommentText: String
    
    @Binding var isUserAtBottom: Bool
    @Binding var isLoadingOlderComments: Bool
    @Binding var scrollPositionID: String?
    
    let defaultScrollAnchor: UnitPoint
    
    var body: some View {
        ScrollView {
            if isLoadingOlderComments{
                ProgressView()
            }
            if let parentComment {
                CommentItemView(
                    comment: parentComment,
                    showImagePicker: false,
                    openReplyInSheet: openReplyInSheet,
                    selectedComment: $selectedCommentForReply
                )
                .padding(.leading, 8)
            }
            
            LazyVStack(spacing: 0) {
                ForEach(commentModel.list, id: \.id) { comment in
                    CommentItemView(
                        comment: comment,
                        showImagePicker: showImagePicker,
                        openReplyInSheet: openReplyInSheet,
                        selectedComment: $selectedCommentForReply
                    )
                    .id(comment.id)
                    .animation(nil)
                    .onAppear {
                        onCommentAppear(comment)
                    }
                    .padding(.horizontal, 16)
                    .padding(.leading, parentComment == nil ? 0 : 24)
                    .contentShape(Rectangle())
                    .contextMenu {
                        CommentItemActions(comment: comment, onEdit: {
                            selectedCommentForEdit = comment
                            editedCommentText = comment.content
                        })
                    }
                }
                
                VStack {}
                    .id("bottom")
                    .frame(height: 8)
                    .onAppear {
                        if !isUserAtBottom { isUserAtBottom = true }
                    }
                    .onDisappear {
                        if isUserAtBottom { isUserAtBottom = false }
                    }
            }
            .scrollTargetLayout()
            .id(commentModel.list.count / 200)
            .task {
                scrollToBottom()
                DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) {
                    scrollToBottom()
                }
            }
            .onChange(of: commentModel.list.count) { _ in
                if isUserAtBottom {
                    scrollToBottom()
                }
            }
        }
        .defaultScrollAnchor(defaultScrollAnchor)
        .scrollPosition(id: $scrollPositionID)
    }
    
    private func onCommentAppear(_ comment: CommentItem) {
        if let index = commentModel.list.firstIndex(of: comment) {
            if index == 2 || (commentModel.list.count < 3 && index == 0) {
                loadOlderComments()
            }
        }
    }
    
    private func loadOlderComments() {
        guard !isLoadingOlderComments,
              !commentModel.list.isEmpty,
              !isUserAtBottom
        else { return }
        
        isLoadingOlderComments = true
        scrollPositionID = commentModel.list.first?.id
        
        Task {
            await commentModel.loadMoreComments()
            isLoadingOlderComments = false
        }
    }
    
    private func scrollToBottom() {
        if let last = commentModel.list.last {
            scrollPositionID = last.id
            isUserAtBottom = true
        }
    }
}
