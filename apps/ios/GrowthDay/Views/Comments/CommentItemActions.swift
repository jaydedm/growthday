import SwiftUI

struct CommentItemActions: View {
    var comment: CommentItem
    var onEdit: () -> Void

    @Environment(CommentListViewModel.self) var viewModel

    @State var isUserSelf = false

    private var canEdit: Bool { isUserSelf }
    private var canDelete: Bool { isUserSelf || viewModel.isModerator }
    private var canRemoveImage: Bool { isUserSelf && !(comment.images?.isEmpty ?? true) }

    var body: some View {
        VStack {
            if canEdit {
                Button(action: {
                    onEdit()
                }) {
                    Label("Edit", systemImage: "pencil")
                }
            }
            if canDelete {
                Button(role: .destructive, action: {
                    viewModel.delete(comment)
                }) {
                    Label("Delete", systemImage: "trash")
                }
            }
            if canRemoveImage {
                Button(role: .destructive, action: {
                    viewModel.deleteImage(comment)
                }) {
                    Label("Remove Image", systemImage: "trash")
                }
            }


        }
        .onFirstAppear {
            Task{
                let publicProfileId = comment.author?.publicProfileId
                isUserSelf = viewModel.selfPublicProfileId == publicProfileId
            }
        }

    }

}
