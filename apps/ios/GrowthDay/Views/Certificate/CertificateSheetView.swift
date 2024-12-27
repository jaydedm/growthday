import SwiftUI

struct CertificateSheetView: View {
    var certificate: CourseCertificate
    @Environment(AlertPopupModel.self) private var alertPopup
    @State private var isLoading = false
    @State private var isDownloading = false
    @State private var certificateImage: UIImage?
    
    
    var body: some View {
        VStack(alignment: .center, spacing: 20) {
            headerSection
            Spacer()
            certificateImageView
            Spacer()
            actionButtons
            Spacer()
        }
        .padding()
        .task {
            await loadCertificateImage()
        }
    }
    
    private var headerSection: some View {
        HStack {
            VStack(alignment: .leading) {
                Text("Certificate of Completion")
                    .typography(.heading3)
                
                if let createdAt = certificate.createdAt {
                    Text("You've completed this course on \(createdAt.formattedAsMMMDDYYYY)")
                        .typography(.body)
                }
            }
            Spacer()
        }
        .padding(.top, 8)
    }
    
    private var certificateImageView: some View {
        Group {
            if isLoading {
                ProgressView()
            } else if let image = certificateImage {
                Image(uiImage: image)
                    .resizable()
                    .scaledToFit()
                    .frame(maxHeight: 240)
            }
        }
    }
    
    private var actionButtons: some View {
        VStack(spacing: 8) {
            Button(action: {
                downloadCertificate()
            }) {
                Label("Download", systemImage: "arrow.down.circle")
            }
            .buttonStyle(.secondary, isDisabled: isDownloading)
            .padding(.horizontal)
            .disabled(isDownloading)
            
            if let shareImage = certificateImage {
                Text("Or")
                    .foregroundColor(.textSecondary)
                
                Button(action: {}) {
                    ShareLink(item: shareImage, preview: SharePreview("Certificate", image: Image(uiImage: shareImage)))
                        .padding(.horizontal)
                }
                .buttonStyle(.primary)
                .padding(.horizontal)
                
            }
        }
    }
    
    
    private func downloadCertificate() {
        guard let shareImage = certificateImage else {
            alertPopup.message = "Download failed: No image available"
            return
        }
        
        isDownloading = true
        ImageSaver().writeToPhotoAlbum(image: shareImage)
        isDownloading = false
        alertPopup.message = "Saved to photos"
    }
    
    @MainActor
    private func loadCertificateImage() async {
        guard let imageUrl = certificate.image.url,
              let url = URL(string: imageUrl) else {
            return
        }
        
        isLoading = true
        do {
            let (data, _) = try await URLSession.shared.data(from: url)
            if let uiImage = UIImage(data: data) {
                certificateImage = uiImage
            }
        } catch {
        }
        isLoading = false
    }
}
