import Foundation
import AWSS3StoragePlugin
import SwiftUI
import Amplify

struct MediaCommentView: View {
    @FocusState.Binding var focusedField: MediaActionsTextInputs?
    @Environment(MediaPlayerViewState.self) private var viewState
    @Environment(MediaPlayerModel.self) private var player
   
   
    var body: some View {
        VStack(spacing: 0) {
            if let entityId = player.currentItem?.entityId {
                CommentListView(focusedField: $focusedField, parentId: entityId)
                    .onTapGesture {
                        $focusedField.wrappedValue = nil
                    }
                    .keyboardAware()
            }
        }
    }
}
