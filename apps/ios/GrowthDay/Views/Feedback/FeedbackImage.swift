import SwiftUI
import PhotosUI

struct FeedbackImage: View {
    @Binding var image: UIImage?
    @Binding var isLoading: Bool
    @Binding var selectedImageItems: [PhotosPickerItem]

    var body: some View {
        HStack {
            Spacer()
            ZStack(alignment: .center) {
                if let selectedImage = image {
                    Image(uiImage: selectedImage)
                        .resizable()
                        .scaledToFill()
                        .frame(width: 150, height: 150)
                        .clipped()
                        .cornerRadius(8)
                        .overlay(
                            VStack {
                                HStack {
                                    Spacer()
                                    Button(action: {
                                        image = nil
                                        selectedImageItems.removeAll()
                                    }) {
                                        Image(systemName: "xmark")
                                            .resizable()
                                            .scaledToFit()
                                            .frame(width: 8, height: 8)
                                            .foregroundColor(.neutral900)
                                    }
                                    .padding(6)
                                    .background(.neutral50)
                                    .clipShape(Circle())
                                    .padding(2)
                                }
                                Spacer()
                            }
                        )
                } else {
                    PhotosPicker(
                        selection: $selectedImageItems,
                        maxSelectionCount: 1,
                        photoLibrary: .shared()
                    ) {
                        if isLoading {
                            ProgressView()
                        } else {
                            ZStack {
                                Image(systemName: "photo.badge.plus")
                                    .resizable()
                                    .frame(width: 24, height: 20)
                                    .foregroundColor(.gray)
                            }
                            .frame(width: 150, height: 150)
                            .background(.neutral50)
                        }
                    }
                    .onChange(of: selectedImageItems) { newItems in
                        Task {
                            await handleImageSelection(newItems: newItems)
                        }
                    }
                }
            }
            .frame(width: 150, height: 150)
            .background(.neutral50)
            .cornerRadius(8)
            Spacer()
        }
    }

    private func handleImageSelection(newItems: [PhotosPickerItem]) async {
        guard newItems.first != nil else { return }

        isLoading = true
        for item in newItems {
            if let selectedImage = try? await item.loadTransferable(type: Image.self) {
                DispatchQueue.main.async {
                    image = ImageRenderer(content: selectedImage).uiImage
                }
            } else {
                print("Error loading image")
            }
        }
        isLoading = false
    }
}
