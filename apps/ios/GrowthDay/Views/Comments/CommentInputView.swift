import SwiftUI

struct CommentInputView: View {
    @Binding var commentText: String
    @Binding var imageInputs: [ImageInput]
    @Binding var isImageProcessing: Bool
    var focusedField: FocusState<MediaActionsTextInputs?>.Binding?
    var commentType: CommentType
    var showImagePicker: Bool
    var onCommentSubmit: () -> Void
    @Environment(UserProfileViewModel.self) var userProfileViewModel

    var body: some View {
        VStack {
            Divider()
            if showImagePicker && !imageInputs.isEmpty {
                imageScrollView
            }
            inputArea
        }
        .padding([.leading, .trailing], 16)
        .frame(height: showImagePicker && !imageInputs.isEmpty ? 154 : 40)
    }


    private var imageScrollView: some View {
        ScrollView(.horizontal) {
            HStack {
                ForEach(imageInputs) { input in
                    ImageViewer(imageInput: input, height: 60, width: 60, enableFullScreen: true, showDeleteIcon: true) { _ in
                        imageInputs.removeAll { $0.id == input.id }
                    }
                    .padding(.all, 2)
                }
                Spacer()
            }
        }
    }

    private var inputArea: some View {
        HStack {
            if let userProfile = userProfileViewModel.userProfile {
                AvatarView(
                    name: userProfile.displayName ?? "",
                    imageInput: userProfile.profileImage.map {
                        ImageInput(height: $0.height, width: $0.width, URL: $0.url ?? "")
                    },
                    size: 34,
                    showBorder: false
                ).padding(.trailing, 8)
            }

            textInput

            if showImagePicker && imageInputs.isEmpty {
                imagePickerButton
            }

            submitButton
        }
    }

    private var textInput: some View {
        ZStack(alignment: .topLeading) {
            if let focusedField = focusedField {
                TextEditor(text: $commentText)
                    .typography(.body)
                    .focused(focusedField, equals: .comments)
                    .frame(height: 40)
                if !(focusedField.wrappedValue == .comments) && commentText.isEmpty {
                    Text(commentType == .comment ? "Add a comment..." : "Add a reply...")
                        .typography(.body)
                        .padding(.leading, 8)
                        .padding(.top, 8)
                }
            } else {
                TextField(commentType == .comment ? "Add a comment..." :  "Add a reply...", text: $commentText)
                    .typography(.body)
                    .padding(.leading, 8)
                    .frame(height: 40)
            }
        }
        .background(
            RoundedRectangle(cornerRadius: 10)
                .fill(Color.gray.opacity(0.2))
        )
        .padding(.horizontal, 4)
        .overlay(
            RoundedRectangle(cornerRadius: 10)
                .stroke(focusedField?.wrappedValue == .comments ? Color.blue : Color.clear, lineWidth: 1)
        )
        .cornerRadius(10)
    }

    private var imagePickerButton: some View {
        CdnImagePicker(
            onChange: { inputs in
                imageInputs.append(contentsOf: inputs)
            },
            featureName: "comments",
            onProcessingStateChange: { isProcessing in
                isImageProcessing = isProcessing
            },
            maxSelectionCount: 1
        )
        .padding(.trailing, 8)
    }

    private var submitButton: some View {
        Button(action: onCommentSubmit) {
            Image(systemName: "paperplane.fill")
                .frame(width: 32, height: 32)
        }
        .locked()
        .disabled(isImageProcessing || commentText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
    }
}
