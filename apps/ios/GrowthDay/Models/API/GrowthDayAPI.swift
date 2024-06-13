import Foundation
import AWSPluginsCore
import Amplify

struct GrowthDayAPI {    
    static func query<R: Decodable>(request: GraphQLRequest<R>) async -> R? {
        do {
            let response = try await Amplify.API.query(request: request)
            switch response {
            case .success(let responseData):
                return responseData
            case .failure(let errorMessage):
                print("Error fetching API data: \(errorMessage)")
                return nil
            }
        } catch {
            print("Error unwrapping API data: \(error)")
            return nil
        }
    }
    
    static func mutate<R: Decodable>(request: GraphQLRequest<R>) async -> R? {
            do {
                let response = try await Amplify.API.mutate(request: request)
                switch response {
                case .success(let responseData):
                    return responseData
                case .failure(let errorMessage):
                    print("Error mutating API data: \(errorMessage)")
                    return nil
                }
            } catch {
                print("Error unwrapping mutation response: \(error)")
                return nil
            }
        }

    static func createSubscription<M: Model>(_ modelType: M.Type,
                                             type: GraphQLSubscriptionType,
                                             includes: IncludedAssociations<M> = { _ in [] }) async -> AmplifyAsyncThrowingSequence<GraphQLSubscriptionEvent<M>> {
        return Amplify.API.subscribe(request: .subscription(of: M.self, type: type, includes: includes))
    }
}
