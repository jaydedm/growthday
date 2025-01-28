import SwiftUI

struct ChatMessageActions: View {
    var message: ChatMessage
    var onEdit: () -> Void

    @Environment(ChatMessageViewModel.self) var viewModel

    @State var isUserSelf = false
    @State var isUserBanned = false

    var body: some View {
        VStack {
            if viewModel.isBanned == false {

                if isUserSelf {
                    Button(action: {
                        onEdit()
                    }) {
                        Label("Edit", systemImage: "pencil")
                    }
                }
                if viewModel.isModerator == true {
                    Button(action: {
                        Task { await pinUnPinMessage(message) }
                    }) {
                        Label(message.pinnedState == .pinned ? "UnPin" : "Pin", systemImage: message.pinnedState == .pinned ? "pin.slash" : "pin")
                    }
                }

                if viewModel.isModerator == true || isUserSelf {
                    Button(role: .destructive, action: {
                        Task { await viewModel.delete(message: message) }
                    }) {
                        Label("Delete", systemImage: "trash")
                    }
                }

                if viewModel.isModerator == true && !isUserBanned {
                    Button(role: .destructive, action: {
                        if let publicProfileId = message.author?.publicProfileId {
                            Task { await viewModel.banUser(profileId: publicProfileId)}
                        }
                    }) {
                        Label("Ban user", systemImage: "nosign")
                    }
                }

            }

        }
        .onFirstAppear {
            isUserSelf = viewModel.selfPublicProfileId == message.author?.publicProfileId
            if let publicProfileId = message.author?.publicProfileId, viewModel.chatRoom?.bannedUsers?.contains(where: { moderator in
                moderator == publicProfileId
            }) == true {
                isUserBanned = true
            }
        }
    }

    private func pinUnPinMessage(_ message: ChatMessage) async {
        var updatedMessage = message
        updatedMessage.pinnedState = message.pinnedState == .pinned ? .unpinned : .pinned
        await viewModel.edit(message: updatedMessage)
    }
}
