import SwiftUI

struct CommunityFeedItemOptions: View {
    @Binding var item: CommunityItem
    @Environment(CommunityFeedListViewModel.self) var viewModel
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(UserProfileViewModel.self) var userProfileViewModel

    var isUserSelf: Bool { userProfileViewModel.userProfile?.owner == item.authorId }
    @State private var showActionSheet: Bool = false

    @State private var selectedCommunityItemForEdit: CommunityItem?
    @State private var editedCommentText = ""

    private var hasActions: Bool {
        isUserSelf || (authSession.user?.isInGroup(.content) ?? false)
    }
    
    var body: some View {
        if hasActions {
            Button(action: {
                showActionSheet.toggle()
            }) {
                Image(systemName: "ellipsis")
                    .rotationEffect(.degrees(-90))
                    .contentShape(Rectangle())
                    .foregroundColor(.textPrimary)

            }
            .padding(.leading, 4)
            .actionSheet(isPresented: $showActionSheet) {
                actionSheetContent()
            }
            .sheet(isPresented: Binding(get: { selectedCommunityItemForEdit != nil }, set: { _ in selectedCommunityItemForEdit = nil })) {
                if selectedCommunityItemForEdit != nil {
                    EditCommentModal(editedText: $editedCommentText, onSave: { saveEditedComment() })
                        .padding()
                        .presentationDetents([.fraction(0.3)])
                        .presentationDragIndicator(.visible)
                }
            }
        }
    }



    private func actionSheetContent() -> ActionSheet {
        var buttons: [ActionSheet.Button] = []

        if isUserSelf {
            buttons.append(.default(Text("Edit"), action: {
                selectedCommunityItemForEdit = item
                editedCommentText = item.content ?? ""
            }))

            if !(item.images?.isEmpty ?? true) {
                buttons.append(.destructive(Text("Remove Image"), action: {
                    Task {
                        await viewModel.deleteCommentImage(item: item)
                    }
                }))
            }

            buttons.append(.destructive(Text("Delete"), action: {
                Task {
                    await viewModel.deleteComment(id: item.commentId)
                }
            }))
        }

        if let user = authSession.user, user.isInGroup(.content) {
            buttons.append(.destructive(Text("Delete"), action: {
                Task {
                    await viewModel.deleteComment(id: item.commentId)
                }
            }))
        }

        buttons.append(.cancel())
        return ActionSheet(title: Text("Options"), buttons: buttons)
    }

    private func saveEditedComment() {
        guard let comment = selectedCommunityItemForEdit else { return }
        var updatedItem = comment
        updatedItem.content = editedCommentText

        Task {
            await viewModel.editComment(item: updatedItem)
            selectedCommunityItemForEdit = nil
            editedCommentText = ""
        }
    }
}
