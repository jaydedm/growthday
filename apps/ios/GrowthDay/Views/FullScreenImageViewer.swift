import SwiftUI
import Kingfisher


// View to display an image in full-screen mode with options for deletion
struct FullScreenImageViewer: View {
    var imageInput: ImageInput
    var onDelete: ((ImageInput) -> Void)? = nil

    @Binding var isPresented: Bool
    @State private var isProcessing = false
    @State private var image: UIImage? = nil
    @State private var isActionSheetPresented = false

    private var isCDNImage: Bool {
        imageInput.cdnId != nil && imageInput.cdnId?.isEmpty == false
    }

    private var isValidImageURL: Bool {
        guard let url = URL(string: imageInput.URL) else { return false }
        guard let scheme = url.scheme?.lowercased(), scheme == "http" || scheme == "https" else {
            return false
        }
        
        let validExtensions = ["jpg", "jpeg", "png", "webp"]
        return validExtensions.contains(url.pathExtension.lowercased())
    }

    var body: some View {
        NavigationView {
            VStack {
                if isCDNImage, let url = URL(string: imageInput.URL) {
                        KFImage(url)
                        .resizable()
                        .scaledToFit()
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                } else if isValidImageURL, let url = URL(string: imageInput.URL) {
                    KFImage(url)
                        .resizable()
                        .scaledToFit()
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                }else if let image {
                    Image(uiImage: image)
                        .resizable()
                        .scaledToFit()
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                } else {
                    ProgressView()
                        .task {
                            self.image = await AmplifyImageService.download(path: imageInput.URL)
                        }
                }
            }
            .navigationBarItems(
                leading: closeButton,
                trailing: actionButton
            )
            .actionSheet(isPresented: $isActionSheetPresented, content: actionSheetContent)
        }
    }

    // Action button to show options
    private var actionButton: some View {
        Group {
            if isProcessing {
                ProgressView()
            } else {
                if onDelete != nil {
                Button(action: { isActionSheetPresented = true }) {
                    Image(systemName: "ellipsis")
                        .foregroundColor(.textPrimary)
                        .rotationEffect(.degrees(-90))
                }
            }
        }
    }
    }

    // Close button to dismiss full-screen view
    private var closeButton: some View {
        Button(action: {
            isPresented = false
        }) {
            Image(systemName: "xmark")
                .foregroundColor(Color.primary)
        }
    }

    // Action sheet content with delete option
    private func actionSheetContent() -> ActionSheet {
        ActionSheet(
            title: Text("Image"),
            buttons: [
                .destructive(Text("Delete"), action: {
                    isProcessing = true
                    Task {
                        await deleteImage()
                    }
                }),
                .cancel()
            ]
        )
    }

    // Function to delete the image
    private func deleteImage() async {
        if isCDNImage{
            if let cdnId = imageInput.cdnId{
                await GrowthDayAPI.mutate(request: .deleteCdnImage(id: cdnId))
            }
            isProcessing = false
            onDelete?(imageInput)
            isPresented = false
        }else{
        await AmplifyImageService.remove(path: imageInput.URL)
        isProcessing = false
        onDelete?(imageInput)
        isPresented = false
    }

    }
}
