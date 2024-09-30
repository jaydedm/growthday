import Foundation
import BrazeKit

struct BrazeService {
    static var shared: Braze? = nil
    
    static func configure() {
        let apiKey = StatsigService.store(for: .brazeiOSAppApiKey)
        let endpoint = StatsigService.store(for: .brazeSDKEndpoint)
        
        let configuration = Braze.Configuration(
            apiKey: apiKey,
            endpoint: endpoint
        )
        
        let braze = Braze(configuration: configuration)
        shared = braze
    }
}
