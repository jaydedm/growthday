import SwiftUI
import Amplify

struct CertificateList: View {
    @State private var viewModel = CertificateListViewModel()
    
    var body: some View {
        VStack(alignment: .leading) {
            if !viewModel.certificateItems.isEmpty {
                Section {
                    Text("Certificates of Completion")
                        .typography(.heading3)
                        .padding(.top, 20)
                        .padding(.horizontal, 16)
                    
                    Divider()
                        .padding(.bottom, 12)
                }
            }
            
            ForEach(viewModel.certificateItems) { certificate in
                CertificateCard(certificate: certificate)
                    .padding(.bottom, 8)
                    .onAppear {
                        if shouldLoadMoreData(for: certificate) {
                            Task {
                                await viewModel.loadCertificates()
                            }
                        }
                    }
                
                Divider()
                    .padding(.top, 4)
                    .padding(.bottom, 12)
                
                
            }
            
            if viewModel.isLoadingMore {
                ProgressView()
            }
        }
        .refreshable {
            await viewModel.search()
        }
        .onAppear {
            Task {
                await viewModel.search()
            }
        }
    }
    
    
    private func shouldLoadMoreData(for certificate: CourseCertificate) -> Bool {
        guard let lastCertificateId = viewModel.certificateItems.last?.id else { return false }
        return lastCertificateId == certificate.id
    }
    
}
