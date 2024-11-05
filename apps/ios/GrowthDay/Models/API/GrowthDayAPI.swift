import Foundation
import AWSPluginsCore
import Amplify
import OSLog

struct GrowthDayAPI {
    static let logger = Logger(subsystem: "GrowthDayAPI", category: "Network Requests")
    
    static func query<R: Decodable>(request: GraphQLRequest<R>) async -> R? {
        do {
            let response = try await Amplify.API.query(request: request)
            switch response {
            case .success(let responseData):
                logger.info("Successful query for \(String(describing: request.decodePath))")
                return responseData
            case .failure(let errorMessage):
                logger.error("Error in the query \(String(describing: request.decodePath)): \(errorMessage)")
                return nil
            }
        } catch {
            logger.error("Error unwrapping API data: \(error)")
            return nil
        }
    }

    static func mutate<R: Decodable>(request: GraphQLRequest<R>) async -> R? {
            do {
                let response = try await Amplify.API.mutate(request: request)
                switch response {
                case .success(let responseData):
                    logger.info("Successful mutation for \(String(describing: responseData.self))")
                    return responseData
                case .failure(let errorMessage):
                    logger.error("Failed mutation for \(String(describing: request.decodePath)): \(errorMessage)")
                    return nil
                }
            } catch {
                logger.error("Error unwrapping mutation response: \(error)")
                return nil
            }
        }

    static func subscribe<M: Model>(request: GraphQLRequest<M>) async -> AmplifyAsyncThrowingSequence<GraphQLSubscriptionEvent<M>> {
            return Amplify.API.subscribe(request: request)
    }
}
