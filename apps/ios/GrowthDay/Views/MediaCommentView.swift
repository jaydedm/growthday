import Foundation
import AWSS3StoragePlugin
import SwiftUI
import Amplify

struct MediaCommentView: View {
    var focusedField: FocusState<MediaActionsTextInputs?>.Binding
    @Environment(MediaPlayerViewState.self) private var viewState
    @Environment(MediaPlayerModel.self) private var player
   
   
    var body: some View {
        VStack(spacing: 0) {
            if let entityId = player.currentItem?.entityId{
                CommentListView(focusedField: focusedField, entityId: entityId)
            }
        }
        .presentationDragIndicator(.hidden)
        .presentationDetents([.height(viewState.detailsViewHeight), .large])
        .interactiveDismissDisabled()
        .presentationBackgroundInteraction(.enabled(upThrough: .height(viewState.detailsViewHeight)))
    }
}
