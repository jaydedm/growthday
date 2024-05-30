import Foundation
import Amplify

struct GrowthDayAPI {    
    static func query<R: Decodable>(request: GraphQLRequest<R>) async -> R? {
        do {
            let response = try await Amplify.API.query(request: request)
            switch response {
            case .success(let responseData):
                return responseData
            case .failure(let errorMessage):
                print("Error fetching API data: \(errorMessage.underlyingError)")
                return nil
            }
        } catch {
            print("Error unwrapping API data: \(error)")
            return nil
        }
    }
}
