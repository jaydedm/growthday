import SwiftUI

struct ChatMessageInput: View {
    @State var messageText: String = ""
    @FocusState.Binding var focused: Bool

    @Environment(UserProfileViewModel.self) var userProfileViewModel
    var onSend: (_ messageText: String) -> Void
    
    var body: some View {
        Divider()
        HStack {
            if let userProfile = userProfileViewModel.userProfile {
                AvatarView(
                    name: userProfile.displayName ?? "",
                    imageInput: userProfile.profileImage.map {
                        ImageInput(height: $0.height, width: $0.width, URL: $0.s3Key)
                    },
                    size: 36,
                    showBorder: false
                ).padding(.trailing, 8)
            }
            
            HStack(alignment: .center) {
                ZStack(alignment: .leading) {
                    TextEditor(text: $messageText)
                        .typography(.body)
                        .focused($focused)
                        .frame(minHeight: 32, maxHeight: 64)
                    
                    if !focused && messageText.isEmpty {
                        Text("Add a message...")
                            .typography(.body)
                            .padding(.leading, 4)
                    }
                }
                .background(
                    RoundedRectangle(cornerRadius: 10)
                        .fill(Color.gray.opacity(0.2))
                )
                .padding(.horizontal, 4)
                .overlay(
                    RoundedRectangle(cornerRadius: 10)
                        .stroke(focused ? Color.blue : Color.clear, lineWidth: 1)
                )
                .cornerRadius(10)
                
                Button(action: {
                    withAnimation {
                        onSend(messageText)
                        messageText = ""
                        focused = false
                    }
                }) {
                    Image(systemName: "paperplane.fill")
                        .frame(width: 32, height: 32)
                }
                .disabled(messageText.isEmpty)
                .padding(.leading, 8)
            }
        }
        .padding([.leading, .trailing], 12)
        .padding(.top, 20)
        .background(Color.neutral50)
    }
}
