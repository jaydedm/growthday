import Amplify
import Foundation
import AWSPluginsCore

extension GraphQLRequest {
    static func getDashboardProgress() async -> GraphQLRequest<DashboardProgress> {
        let owner = await AuthSessionModel.getCurrentUser()?.userId
        let date = Temporal.Date.now().formattedAsYYYYMMDD
        
        var document: String {
          """
              query MyQuery($owner: String!, $date: AWSDate!) {
                getDashboardProgress(date: $date, owner: $owner) {
                  completeTime
                  date
                  children {
                    completeTime
                    parentId
                  }
                  owner
                  createdAt
                  updatedAt
                }
              }
          """
        }
        
        return GraphQLRequest<DashboardProgress>(
            document: document,
            variables: ["date": date, "owner": owner ?? ""],
            responseType: DashboardProgress.self,
            decodePath: "getDashboardProgress",
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func createDashboardProgress(_ dashboardProgress: DashboardProgress) async -> GraphQLRequest<DashboardProgress>? {
        var document: String {
          """
              mutation MyMutation($input: CreateDashboardProgressInput!) {
                createDashboardProgress(input: $input) {
                  owner
                  date
                  createdAt
                  updatedAt
                  completeTime
                  children {
                    parentId
                    completeTime
                  }
                }
              }
          """
        }
        
        var input: Any? = nil
        
        do {
            let data = try JSONEncoder().encode(DashboardProgressInput(from: dashboardProgress))
            input = try JSONSerialization.jsonObject(with: data, options: [])
        } catch {
            print("Error creating DashboardProgress: \(error.localizedDescription)")
            return nil
        }
        
        return GraphQLRequest<DashboardProgress>(
            document: document,
            variables: ["input": input as Any],
            responseType: DashboardProgress.self,
            decodePath: "createDashboardProgress",
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func updateDashboardProgress(_ dashboardProgress: DashboardProgress) async -> GraphQLRequest<DashboardProgress>? {
        var document: String {
          """
              mutation MyMutation($input: UpdateDashboardProgressInput!) {
                updateDashboardProgress(input: $input) {
                  owner
                  date
                  createdAt
                  updatedAt
                  completeTime
                  children {
                    parentId
                    completeTime
                  }
                }
              }
          """
        }
        
        var input: Any? = nil
        
        do {
            let data = try JSONEncoder().encode(DashboardProgressInput(from: dashboardProgress))
            input = try JSONSerialization.jsonObject(with: data, options: [])
        } catch {
            print("Error creating DashboardProgress: \(error.localizedDescription)")
            return nil
        }
        
        return GraphQLRequest<DashboardProgress>(
            document: document,
            variables: ["input": input as Any],
            responseType: DashboardProgress.self,
            decodePath: "updateDashboardProgress",
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}

struct DashboardProgressInput: Encodable {
    let date: String
    var completeTime: Temporal.DateTime?
    var children: [DashboardProgressItem]?
    let owner: String
    
    init(from dashboardProgress: DashboardProgress) {
        self.date = Temporal.Date.now().formattedAsYYYYMMDD
        self.completeTime = dashboardProgress.completeTime
        self.children = dashboardProgress.children
        self.owner = dashboardProgress.owner
    }
}

