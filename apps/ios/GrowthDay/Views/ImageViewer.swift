import SwiftUI
import Kingfisher

// View to display an image with options for full-screen and deletion
struct ImageViewer: View {
    var imageInput: ImageInput
    var height: CGFloat
    var width: CGFloat
    var enableFullScreen: Bool? = false
    var showDeleteIcon: Bool? = false
    var onDelete: ((ImageInput) -> Void)? = nil
    var cornerRadius: Double? = nil
    @State private var isFullScreen = false
    @State private var image: UIImage? = nil

    private var isCDNImage: Bool {
        imageInput.cdnId != nil && imageInput.cdnId?.isEmpty == false
    }

    private var isValidImageURL: Bool {
        guard let url = URL(string: imageInput.URL) else { return false }
        let validExtensions = ["jpg", "jpeg", "png", "webp"]
        return validExtensions.contains(url.pathExtension.lowercased())
    }

    var body: some View {
        ZStack(alignment: .topTrailing) {
            // Full-screen button if enabled
            if enableFullScreen == true {
                Button(action: {
                    isFullScreen.toggle()
                }) {
                    content
                }
                .fullScreenCover(isPresented: $isFullScreen) {
                    FullScreenImageViewer(imageInput: imageInput, onDelete: onDelete, isPresented: $isFullScreen)
                }
            } else {
                content
            }

            // Delete button if enabled
            if showDeleteIcon == true {
                Button(action: {
                    onDelete?(imageInput)
                }) {
                    Image(systemName: "xmark")
                        .resizable()
                        .scaledToFit()
                        .frame(width: 8, height: 8)
                        .foregroundColor(.neutral900)
                }
                .padding(6)
                .background(Color.neutral50)
                .clipShape(Circle())
                .padding(2)
                .offset(x: -0.5, y: 0.5)
            }
        }
        .frame(width: width, height: height)
        .onFirstAppear {
            loadImage()
        }
    }

    // Content view for the image or a progress view
    @ViewBuilder
    private var content: some View {
        if isCDNImage, let url = URL(string: imageInput.URL) {
                KFImage(url)
                    .resizable()
                    .scaledToFill()
                    .frame(width: width, height: height)
                    .cornerRadius(cornerRadius ?? 8)
                    .clipped()
        } else if isValidImageURL, let url = URL(string: imageInput.URL) {
            KFImage(url)
                .resizable()
                .scaledToFill()
                .frame(width: width, height: height)
                .cornerRadius(cornerRadius ?? 8)
                .clipped()
        } else if let image = image {
            Image(uiImage: image)
                .resizable()
                .scaledToFill()
                .frame(width: width, height: height)
                .cornerRadius(cornerRadius ?? 8)
                .clipped()
        } else {
            ProgressView()
                .frame(width: width, height: height)
        }
    }

    // Function to load the image
    private func loadImage() {
        if isCDNImage{
        Task {
            self.image = await AmplifyImageService.download(path: imageInput.URL)
        }
        } else if !isValidImageURL {
            Task {
                self.image = await downloadImage(from: imageInput.URL)
            }
        }
    }

    // Helper function to download an image from a URL
    private func downloadImage(from urlString: String) async -> UIImage? {
        guard let url = URL(string: urlString) else { return nil }
        do {
            let (data, _) = try await URLSession.shared.data(from: url)
            return UIImage(data: data)
        } catch {
            print("Failed to download image: \(error)")
            return nil
        }
    }
}

extension URL {
    var pathExtension: String {
        return (self.path as NSString).pathExtension
    }
}
