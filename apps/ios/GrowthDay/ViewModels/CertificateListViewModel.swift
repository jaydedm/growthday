import SwiftUI
import Amplify

@Observable
class CertificateListViewModel {
    var certificateItems: [CourseCertificate] = []
    var isLoading: Bool = false
    var isLoadingMore: Bool = false
    
    @ObservationIgnored private var currentFrom: Int = 0
    @ObservationIgnored private var pageSize: Int = 10
    @ObservationIgnored private var isFetching: Bool = false
    @ObservationIgnored var hasMoreData: Bool = true
    @ObservationIgnored private var nextToken: String? = nil
    
    /// Resets the state before performing a new search or reload
    private func resetState() {
        certificateItems = []
        currentFrom = 0
        hasMoreData = true
        isLoading = true
        nextToken = nil
    }
    
    /// Initiates a new search with a reset state
    func search() async {
        resetState()
        await loadCertificates()
    }
    
    /// Loads certificates from the API
    func loadCertificates() async {
        guard !isFetching, hasMoreData else { return }
        
        isFetching = true
        if currentFrom == 0 { isLoading = true }
        else { isLoadingMore = true }
        
        defer {
            isLoading = false
            isLoadingMore = false
            isFetching = false
        }
        
        if let response = await GrowthDayAPI.query(
            request: .listCourseCertificateByOwner(limit: pageSize, nextToken: nextToken)
        ) {
            certificateItems.append(contentsOf: response.items)
            nextToken = response.nextToken
            hasMoreData = nextToken != nil
            
            currentFrom += response.items.count
        }
        
    }
}


extension CourseCertificate: Identifiable {
    public var id: String {
        "\(self.entityId)-\(self.owner)-\(self.createdAt?.formattedAsMMMDDYYYY ?? "")"
    }
}
