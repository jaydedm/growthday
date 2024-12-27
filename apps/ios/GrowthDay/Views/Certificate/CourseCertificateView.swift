import SwiftUI

struct CourseCertificateView: View {
    @Environment(MediaPlayerModel.self) private var player
    @Environment(UserProfileViewModel.self) var userProfileViewModel
    @Environment(MediaPlayerViewState.self) var viewState

    @State var certificate: CourseCertificate? = nil
    @State private var showCertificateSheet = false
    
    var body: some View {
        VStack {
            if player.progress.isCourseComplete {
                Button(action: {
                    showCertificateSheet = true
                }) {
                    certificateLineItem
                }
                .sheet(isPresented: $showCertificateSheet) {
                    if let certificate{
                        CertificateSheetView(certificate: certificate)
                            .presentationDetents([.height(viewState.detailsViewHeight)])
                            .presentationBackgroundInteraction(.enabled)
                            .presentationDragIndicator(.visible)
                    }
                }
                .onAppear {
                    fetchOrGenerateCertificate()
                }
            }
        }
        
    }
    
    private var certificateLineItem: some View {
        HStack {
            VStack(alignment: .center) {
                Spacer()
                Image(systemName: "rosette")
                    .foregroundColor(.textPrimary)
                    .imageScale(.medium)
                Spacer()
            }
            .frame(width: 40, height: 40)
            .background(.neutral50)
            .cornerRadius(8)
            
            VStack(alignment: .leading) {
                Text("Certificate of Completion")
                    .typography(.heading5)
                    .foregroundColor(.textPrimary)
                
                if let createdAt = certificate?.createdAt {
                    Text(
                        createdAt.formattedAsMMMDDYYYY
                    )
                    .typography(.body)
                    .foregroundColor(.textSecondary)
                }
            }
            Spacer()
            Image(systemName: "chevron.right")
                .foregroundColor(.textSecondary)
        }
        .padding()
        .background(.neutral100)
        
    }
    
    private func fetchOrGenerateCertificate() {
        Task {
            guard let entityId = player.currentItem?.entityId else { return }
            
            // Attempt to fetch the certificate
            if let response = await GrowthDayAPI.query(request: .getCourseCertificate(entityId: entityId)) {
                certificate = response
            } else if player.progress.isCourseComplete, let name = userProfileViewModel.userProfile?.displayName, let response = await GrowthDayAPI.query(
                request: .generateCourseCertificate(entityId: entityId, fullName: name)
            ) {
                certificate = response
                
            }
        }
    }
}
