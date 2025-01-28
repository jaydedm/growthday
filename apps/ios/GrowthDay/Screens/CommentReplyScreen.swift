import Foundation
import SwiftUI
import Amplify

struct CommentReplyScreen: View {

    var parentId: String
    var threadId: String?
    var parentType: CommentParentType = .entity
    var showImagePicker = false
    var showTitle: Bool = true
    var focusedField: FocusState<MediaActionsTextInputs?>.Binding?
    var parentComment: CommentItem?
    var topPadding = 16.0

    var body: some View {
        if showTitle {
            CommentListView(focusedField: focusedField, parentId: parentId, threadId: threadId, parentType: parentType, commentType: .reply, showImagePicker: showImagePicker, parentComment: parentComment)
                .padding(.top, topPadding)
                .padding(.bottom, 16)
                .navigationTitle("Replies")
                .id(parentId)
                .track("Comment Reply")
        } else {
            CommentListView(focusedField: focusedField, parentId: parentId, threadId: threadId, parentType: parentType, commentType: .reply, showImagePicker: showImagePicker, parentComment: parentComment)
                .padding(.top, topPadding)
                .padding(.bottom, 16)
                .id(parentId)
                .track("Comment Reply")
        }

    }
}
