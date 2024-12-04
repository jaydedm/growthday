import SwiftUI

struct ChatMessageInput: View {
    @State var messageText: String = ""
    var focusedField: FocusState<MediaActionsTextInputs?>.Binding?

    @Environment(UserProfileViewModel.self) var userProfileViewModel
    var onSend: (_ messageText: String) -> Void

    var body: some View {
        Divider()
        HStack {
            if let userProfile = userProfileViewModel.userProfile {
                AvatarView(
                    name: userProfile.displayName ?? "",
                    imageInput: userProfile.profileImage.map {
                        ImageInput(height: $0.height, width: $0.width, URL: $0.url ?? "")
                    },
                    size: 36,
                    showBorder: false
                ).padding(.trailing, 8)
            }

            HStack(alignment: .center) {
                ZStack(alignment: .topLeading) {
                    if let focusedField = focusedField {
                    TextEditor(text: $messageText)
                        .typography(.body)
                            .focused(focusedField, equals: .chats)
                            .frame(height: 40)
                    } else {
                        TextEditor(text: $messageText)
                            .typography(.body)
                        .frame(minHeight: 32, maxHeight: 56)
                    }

                    if focusedField?.wrappedValue != .chats && messageText.isEmpty {
                        Text("Add a message...")
                            .typography(.body)
                            .padding(.leading, 4)
                            .padding(.top, 8)
                    }
                }
                .background(
                    RoundedRectangle(cornerRadius: 10)
                        .fill(Color.gray.opacity(0.2))
                )
                .padding(.horizontal, 4)
                .overlay(
                    RoundedRectangle(cornerRadius: 10)
                        .stroke(focusedField?.wrappedValue == .chats ? Color.blue : Color.clear, lineWidth: 1)
                )
                .cornerRadius(10)

                Button(action: {
                    withAnimation {
                        onSend(messageText)
                        messageText = ""
                        focusedField?.wrappedValue = .none
                    }
                }) {
                    Image(systemName: "paperplane.fill")
                        .frame(width: 32, height: 32)
                }
                .disabled(messageText.isEmpty)
                .padding(.leading, 8)
            }
        }
        .padding( .vertical , 8)
        .padding( .horizontal , 12)
        .background(Color.neutral50)
    }
}
