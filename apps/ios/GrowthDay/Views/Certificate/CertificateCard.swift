import SwiftUI
import Amplify

struct CertificateCard: View {
    @State var certificate: CourseCertificate
    @State var showCertificateSheet = false
    @State var courseTitle = ""
    var body: some View {
        VStack{
            VStack(alignment: .leading, spacing: 8) {
                if let createdAt = certificate.createdAt{
                    Text(
                        "Earned Certificate of Completion • \(createdAt.formattedAsMMMDDYYYY)"
                    )
                    .typography(.body)
                    .foregroundStyle(.textSecondary)
                }
                Text(courseTitle)
                    .typography(.heading5)
                    .foregroundStyle(.textPrimary)
                
                if let imageUrl = certificate.image.url, let url = URL(string: imageUrl) {
                    AsyncImage(url: url) { image in
                        image
                            .resizable()
                            .scaledToFit()
                            .frame(maxHeight: 300)
                    } placeholder: {
                        ProgressView()
                    }
                }
            }
            .contentShape(Rectangle())
            .onTapGesture {
                showCertificateSheet = true
            }
            .onFirstAppear {
                Task{
                    if let entity = await GrowthDayAPI.query(
                        request: .getEntity(id: certificate.entityId)
                    ) {
                        courseTitle = entity.title
                    }
                }
            }
        } .sheet(isPresented: $showCertificateSheet) {
            CertificateSheetView(certificate: certificate)
                .presentationDetents([.fraction(0.75)])
                .presentationBackgroundInteraction(.enabled)
                .presentationDragIndicator(.visible)
        }
        .padding(.horizontal, 16)
        
    }
}

