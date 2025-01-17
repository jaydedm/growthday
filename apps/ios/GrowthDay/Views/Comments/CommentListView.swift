import Foundation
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

    @State private var isUserAtBottom = true
    @State private var isLoadingOlderComments = false
    
    
    var body: some View {
        VStack(spacing: 0) {
            ScrollViewReader { proxy in
                ZStack(alignment: .top) {
                    if commentModel.isLoading {
                        VStack{
                            ProgressView()
                                .padding(.top, 36)
                            Spacer()
                        }
                    }else if commentModel.list.count == 0 {
                        VStack{
                            if let comment = parentComment {
                                CommentItemView(comment: comment, showImagePicker: false, openReplyInSheet: openReplyInSheet)
                                    .padding( .leading, 8)
                            }
                            Spacer()
                        }
                        .frame(width: UIScreen.main.bounds.width)
                        .contentShape(Rectangle())
                        .onTapGesture {
                            focusedField?.wrappedValue = .none
                        }
                    }else{
                        if openReplyInSheet{
                            CommentItems(proxy: proxy)
                        }else{
                            NavigationStack{
                                CommentItems(proxy: proxy)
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
                            onCommentSubmit: {handleCommentSubmit(proxy: proxy)}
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
                            onCommentSubmit: {handleCommentSubmit(proxy: proxy)}
                        )
                    }
                    
                }
            }
            
        }
        .padding(.top, 16)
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
    
    
    
    @ViewBuilder
    private func CommentItems(proxy: ScrollViewProxy) -> some View {
        ScrollView {
            if let comment = parentComment {
                CommentItemView(comment: comment, showImagePicker: false, openReplyInSheet: openReplyInSheet)
                    .padding( .leading, 8)
            }
            LazyVStack(spacing: 0) {
                ForEach(commentModel.list, id: \.id) { comment in
                    CommentItemView(comment: comment, showImagePicker: showImagePicker, openReplyInSheet: openReplyInSheet)
                        .id(comment.id)
                        .animation(nil)
                        .onAppear {
                            if comment == commentModel.list.first {
                                loadOlderComments(proxy: proxy)
                            }
                        }
                        .contentShape(Rectangle())
                        .contextMenu {
                            CommentItemActions(comment: comment, onEdit: {
                                selectedCommentForEdit = comment
                                editedCommentText = comment.content
                            })
                        }
                    
                }
                VStack{}
                    .id("bottom")
                    .frame(height: 8)
                    .onAppear {
                        if !isUserAtBottom {
                            isUserAtBottom = true
                        }
                    }
                    .onDisappear {
                        if isUserAtBottom {
                            isUserAtBottom = false
                        }
                    }
            }
            .id(commentModel.list.count / 200)
            .padding(.horizontal, 16)
            .padding( .leading, parentComment == nil ? 0 : 24)
            .background(
                GeometryReader { geo in
                    Color.clear
                        .onChange(of: geo.frame(in: .global).minY) { minY in
                            let contentHeight = geo.size.height
                            let scrollViewHeight = UIScreen.main.bounds.height - geo.safeAreaInsets.bottom - 90
                            isUserAtBottom = minY + contentHeight <= scrollViewHeight + 50
                        }
                }
            )
            .task {
                scrollToBottom(proxy: proxy)
                DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) {
                    scrollToBottom(proxy: proxy)
                }
            }
            .onChange(of: commentModel.list.count) { _ in
                if isUserAtBottom {
                    scrollToBottom(proxy: proxy)
                }
            }
        }
        .defaultScrollAnchor(defaultScrollAnchor)
    }
    
    private func loadOlderComments(proxy: ScrollViewProxy) {
        guard !isLoadingOlderComments, !commentModel.list.isEmpty, !isUserAtBottom else { return }
        isLoadingOlderComments = true
        
        let currentTopCommentID = commentModel.list.first?.id
        Task {
            await commentModel.loadMoreComments()
            
            if let currentTopCommentID {
                proxy.scrollTo(currentTopCommentID, anchor: UnitPoint(x: 0.5, y: -250 / UIScreen.main.bounds.height))
            }
            isLoadingOlderComments = false
            
        }
    }
    
    private func scrollToBottom(proxy: ScrollViewProxy) {
        withAnimation(.snappy) {
            if let lastComment = commentModel.list.last {
                proxy.scrollTo(lastComment.id, anchor: .bottom)
                isUserAtBottom = true
            }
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
    private func handleCommentSubmit(proxy: ScrollViewProxy) {
        withAnimation(.snappy) {
            commentModel.create(content: commentText, commentType: commentType, imageInputs: imageInputs)
            commentText = ""
            imageInputs = []
            focusedField?.wrappedValue = .none
            scrollToBottom(proxy: proxy)
        }
    }
}
