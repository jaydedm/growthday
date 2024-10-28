import SwiftUI
import PhotosUI
import Amplify

struct CdnImagePicker: View {
    var onChange: ([ImageInput]) -> Void
    var featureName: String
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
            
            let partitionId = "\(featureName)-\(Date().formattedAsYYYYMM())"
            var imageInputs: [ImageInput] = []
            
            for item in newItems {
                
                if let data = try? await item.loadTransferable(type: Data.self),
                   let uiImage = UIImage(data: data) {
                    if let response = await GrowthDayAPI.mutate(request: .createCdnImage(filename:  UUID().uuidString+".jpeg", partitionId: partitionId)) {
                        
                        if let resizedImage = ResizeImage(image: uiImage, maxDimension: 720){
                            if let uploadUrl = response.uploadUrl, let uploadURL = URL(string: uploadUrl){
                                if await CdnImageService.upload(image: resizedImage, to:  uploadURL, method:  response.uploadUrlRequestMethod?.rawValue ?? "PUT") {
                                    let imageInput = ImageInput(
                                        height: Int(resizedImage.size.height),
                                        width: Int(resizedImage.size.width),
                                        URL: response.cdnUrl,
                                        cdnId: response.id
                                    )
                                    imageInputs.append(imageInput)
                                }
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
