import SwiftUI
import PhotosUI
import Amplify

struct ImagePicker: View {
    var onChange: ([ImageInput]) -> Void
    var featureName: String
    var access: StorageAccessLevel
    var onProcessingStateChange: ((Bool) -> Void)? = nil
    var maxSelectionCount = 10
    @State private var selectedItems: [PhotosPickerItem] = []
    @State private var isLoading = false
    var label: AnyView? = nil


    var body: some View {
        VStack {
            // PhotosPicker allows the user to select images from the photo library
            PhotosPicker(
                selection: $selectedItems,
                maxSelectionCount: maxSelectionCount,
                matching: .images,
                photoLibrary: .shared()

            ) {
                if isLoading {
                    // Show a progress view while images are being uploaded
                    ProgressView()
                } else {
                    if label != nil {
                        label
                    } else {
                        Image(systemName: "photo.badge.plus")
                            .resizable()
                            .frame(width: 24, height: 20)
                            .foregroundColor(.gray)
                    }
                }
            }
            .onChange(of: selectedItems) { newItems in
                handleImageSelection(newItems: newItems)
            }
        }
    }

    // Handle image selection and upload
    private func handleImageSelection(newItems: [PhotosPickerItem]) {
        Task {
            isLoading = true
            onProcessingStateChange?(true)

            var imageInputs: [ImageInput] = []

            for item in newItems {
                if let data = try? await item.loadTransferable(type: Data.self),
                   let uiImage = UIImage(data: data) {
                    if let resizedImage = ResizeImage(image: uiImage, maxDimension: 1080){
                        if let urls = await AmplifyImageService.upload(images: [resizedImage], featureName: featureName, access: access) {
                            for url in urls {
                                let imageInput = ImageInput(
                                    height: Int(resizedImage.size.height),
                                    width: Int(resizedImage.size.width),
                                    URL: url.absoluteString
                                )
                                imageInputs.append(imageInput)
                            }
                        }
                    }
                }
            }
            onChange(imageInputs)
            isLoading = false
            selectedItems = []
            onProcessingStateChange?(false)
        }
    }
}

struct ImageInput: Identifiable, Codable {
    var id: String { cdnId ?? URL }
    var height: Int?
    var width: Int?
    var URL: String
    var cdnId: String?
}

struct ImagePicker_Previews: PreviewProvider {
    static var previews: some View {
        ImagePicker(
            onChange: { _ in },
            featureName: "exampleFeature",
            access: .private,
            onProcessingStateChange: { _ in }
        )
    }
}
