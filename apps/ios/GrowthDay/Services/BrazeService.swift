import Foundation
import BrazeKit

@Observable
class BrazeService {
    static var shared: Braze? = nil
    
    static func configure() {
        let apiKey = StatsigService.store(for: .brazeApiKey)
        let endpoint = StatsigService.store(for: .brazeSdkEndpoint)
        
        let configuration = Braze.Configuration(
            apiKey: apiKey,
            endpoint: endpoint
        )
        
        configuration.logger.level = .info
        
        let braze = Braze(configuration: configuration)
        shared = braze
    }
    
    static func Identify(_ user: User) {
        if let userId = user.userId {
            BrazeService.shared?.changeUser(userId: userId)            
        }
    }
}
