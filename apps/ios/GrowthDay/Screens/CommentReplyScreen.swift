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


    var body: some View {
        CommentListView(focusedField: focusedField, parentId: parentId,threadId:threadId, parentType:parentType, commentType: .reply, showImagePicker: showImagePicker)
            .padding(.vertical, 16)
            .navigationTitle(title)
            .id(parentId)

    }
}


