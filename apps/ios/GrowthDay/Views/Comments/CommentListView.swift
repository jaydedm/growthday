import SwiftUI
import Amplify

struct CommentListView: View {
    var focusedField: FocusState<MediaActionsTextInputs?>.Binding?
    @State private var commentModel = CommentListViewModel()
    @State private var commentText = ""
    @State var imageInputs: [ImageInput] = []
    @State var isImageProcessing: Bool = false
    @State private var selectedCommentForEdit: CommentItem?
    @State private var editedCommentText = ""
    @State private var selectedCommentForReply: CommentItem? = nil

    @State private var isUserAtBottom = true
    @State private var isLoadingOlderComments = false
    @State private var scrollPositionID: String? = nil

    var parentId: String
    var threadId: String? = nil
    var parentType: CommentParentType = .entity
    var commentType: CommentType = .comment

    var showImagePicker = false
    var openReplyInSheet: Bool = false
    var keyboardAware: Bool = false
    var parentComment: CommentItem? = nil
    var defaultScrollAnchor: UnitPoint = .top

    @Environment(UserProfileViewModel.self) var userProfileViewModel
    @Environment(AuthSessionModel.self) private var authSession

    var body: some View {
        VStack(spacing: 0) {
            ZStack(alignment: .top) {
                if commentModel.isLoading {
                    VStack {
                        ProgressView()
                            .padding(.top, 36)
                        Spacer()
                    }
                }
                else if commentModel.list.isEmpty {
                    VStack {
                        if let comment = parentComment {
                            CommentItemView(
                                comment: comment,
                                showImagePicker: false,
                                openReplyInSheet: openReplyInSheet,
                                selectedComment: $selectedCommentForReply
                            )
                            .padding(.leading, 8)
                        }
                        Spacer()
                    }
                    .frame(width: UIScreen.main.bounds.width)
                    .contentShape(Rectangle())
                    .onTapGesture {
                        focusedField?.wrappedValue = .none
                    }
                }
                else {
                    if openReplyInSheet{
                        CommentListContentView(
                            parentComment: parentComment,
                            showImagePicker: showImagePicker,
                            openReplyInSheet: openReplyInSheet,

                            selectedCommentForReply: $selectedCommentForReply,
                            selectedCommentForEdit: $selectedCommentForEdit,
                            editedCommentText: $editedCommentText,

                            isUserAtBottom: $isUserAtBottom,
                            isLoadingOlderComments: $isLoadingOlderComments,
                            scrollPositionID: $scrollPositionID,
                            defaultScrollAnchor: defaultScrollAnchor
                        )
                        .environment(commentModel)
                    } else{
                        NavigationStack {
                            CommentListContentView(
                                parentComment: parentComment,
                                showImagePicker: showImagePicker,
                                openReplyInSheet: openReplyInSheet,

                                selectedCommentForReply: $selectedCommentForReply,
                                selectedCommentForEdit: $selectedCommentForEdit,
                                editedCommentText: $editedCommentText,

                                isUserAtBottom: $isUserAtBottom,
                                isLoadingOlderComments: $isLoadingOlderComments,
                                scrollPositionID: $scrollPositionID,
                                defaultScrollAnchor: defaultScrollAnchor
                            )
                            .environment(commentModel)
                        }
                    }
                }
            }

            if commentModel.isCommentSelectedForReply == false {
                if keyboardAware {
                    CommentInputView(
                        commentText: $commentText,
                        imageInputs: $imageInputs,
                        isImageProcessing: $isImageProcessing,
                        focusedField: focusedField,
                        commentType: commentType,
                        showImagePicker: showImagePicker,
                        onCommentSubmit: {handleCommentSubmit()}
                    )
                    .keyboardAware()
                }else{
                    CommentInputView(
                        commentText: $commentText,
                        imageInputs: $imageInputs,
                        isImageProcessing: $isImageProcessing,
                        focusedField: focusedField,
                        commentType: commentType,
                        showImagePicker: showImagePicker,
                        onCommentSubmit: {handleCommentSubmit()}
                    )
                }

            }
        }
        .onChange(of: selectedCommentForReply) { newValue in
            if let id = newValue?.id {
                scrollPositionID = id
            }
        }
        .sheet(
            isPresented: Binding(
                get: { selectedCommentForReply != nil && openReplyInSheet },
                set: { _ in
                    selectedCommentForReply = nil
                    commentModel.isCommentSelectedForReply = false
                }
            )
        ) {
            VStack {
                HStack {
                    Spacer()
                    Text("Comment Reply")
                        .typography(.heading6)
                    Spacer()
                }
                .padding(.bottom, 8)
                CommentReplyScreen(
                    parentId: selectedCommentForReply?.id ?? "",
                    threadId: commentModel.threadId,
                    parentType: .comment,
                    showImagePicker: showImagePicker,
                    showTitle: false,
                    parentComment: selectedCommentForReply
                )
            }
            .padding(.vertical)
            .presentationDragIndicator(.visible)
        }
        .sheet(isPresented: Binding(get: { selectedCommentForEdit != nil }, set: { _ in selectedCommentForEdit = nil })) {
            if let selectedCommentForEdit {
                EditCommentModal(editedText: $editedCommentText, onSave: { saveEditedComment() })
                    .padding()
                    .presentationDetents([.fraction(0.3)])
                    .presentationDragIndicator(.visible)
            }
        }
        .task {
            if let selfPublicProfileId = userProfileViewModel.userProfile?.publicProfileId {
                let isModerator = authSession.user?.isInGroup(.admin) == true ||
                authSession.user?.isInGroup(.content) == true

                await commentModel.getCommentList(parentId: parentId, selfPublicProfileId: selfPublicProfileId, threadId: threadId ?? parentId, parentType: parentType, commentType: commentType, isModerator: isModerator)
                commentModel.subscribeToCommentCreateEvents()
                commentModel.subscribeToCommentUpdateEvents()
                commentModel.subscribeToCommentDeleteEvents()
            }
        }
        .onDisappear{
            commentModel.onCreateSubscription?.cancel()
            commentModel.onCommentUpdateSubscription?.cancel()
            commentModel.onCommentDeleteSubscription?.cancel()
        }
        .environment(commentModel)
    }



    private func handleCommentSubmit() {
        commentModel.create(
            content: commentText,
            commentType: commentType,
            imageInputs: imageInputs
        )
        commentText = ""
        imageInputs = []
        focusedField?.wrappedValue = .none

        scrollToBottom()

    }

    private func scrollToBottom() {
        if let last = commentModel.list.last {
            scrollPositionID = last.id
            isUserAtBottom = true
        }

    }

    private func saveEditedComment() {
        guard let comment = selectedCommentForEdit else { return }
        var updatedComment = comment
        updatedComment.content = editedCommentText

        Task {
            await commentModel.edit(comment: updatedComment)
            selectedCommentForEdit = nil
            editedCommentText = ""
        }
    }
}
