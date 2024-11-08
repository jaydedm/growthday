import SwiftUI

struct ChallengeBottomBar: View {
    @State private var isCommentsModalPresented: Bool = false
    @State private var isNotesModalPresented: Bool = false
    @FocusState private var focusedField: MediaActionsTextInputs?
    @Environment(ChallengeViewModel.self) var viewModel

    var body: some View {
        HStack {
            Spacer()

            Button(action: {
                isCommentsModalPresented = true
            }) {
                VStack {
                    Image(systemName: "bubble")
                        .padding(.bottom, 2)
                    Text("Comments")
                        .typography(.bodySmall)
                }
            }
            .foregroundColor(.textPrimary)
            .padding(.trailing, 48)
            .sheet(isPresented: $isCommentsModalPresented) {
                if let entityId = viewModel.challenge?.id {
                    CommentListView(focusedField: $focusedField, parentId: entityId, showImagePicker: true)
                        .padding(.vertical, 16)
                        .presentationDragIndicator(.visible)
                } else {
                    ProgressView().padding(.top, 40)
                }
            }

            Button(action: {
                isNotesModalPresented = true
            }) {
                VStack {
                    Image(systemName: "square.and.pencil")
                        .padding(.bottom, 2)
                    Text("Notes")
                        .typography(.bodySmall)
                }
            }
            .foregroundColor(.textPrimary)
            .sheet(isPresented: $isNotesModalPresented) {
                if let entityId = viewModel.challenge?.id {
                    MediaNoteView(parentId: entityId, parentType: .entity, entityType: .challenge) { _ in }
                        .presentationDragIndicator(.visible)
                        .padding(.top, 32)
                } else {
                    ProgressView()
                }
            }

            Spacer()
        }
        .disabled(viewModel.challengeProgress == nil)
        .blur(radius: viewModel.challengeProgress == nil ? 4 : 0)
        .padding(.vertical, 12)
    }
}
