import Foundation
import SwiftUI
import Amplify

struct CommentReplyScreen: View {

    var parentId: String
    var threadId: String? = nil
    var parentType: CommentParentType = .entity
    var showImagePicker = false
    var title: String = "Replies"
    var focusedField: FocusState<MediaActionsTextInputs?>.Binding?
    var parentComment: CommentItem? = nil
    var topPadding = 16.0

    var body: some View {
        CommentListView(focusedField: focusedField, parentId: parentId,threadId:threadId, parentType:parentType, commentType: .reply, showImagePicker: showImagePicker, parentComment: parentComment)
            .padding(.top, topPadding)
            .padding(.bottom, 16)
            .navigationTitle(title)
            .id(parentId)
            .track("Comment Reply")
    }
}


