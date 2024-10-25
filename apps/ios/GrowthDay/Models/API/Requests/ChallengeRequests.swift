import Foundation
import AWSPluginsCore
import Amplify

extension GraphQLRequest {
    static func listChallenges(nextToken: String?) -> GraphQLRequest<Items<Challenge>> {
        let document = """
            query ListChallenges($entityType: EntityType!, $nextToken: String = null) {
              listEntityByEntityTypeAndPublishAt(entityType: $entityType, sortDirection: DESC, limit: 20, nextToken: $nextToken) {
                nextToken
                items {
                  description
                  rootEntityId
                  entityType
                  publishAt
                  id
                  title
                  order
                  visibility
                  images {
                    url
                    imageType
                  }
                  socialProof {
                    parentId
                    joinCount
                  }        
                  startTime
                  validUntil
                  assets {
                    items {
                      id
                      assetType
                      locator
                    }
                  }
                  children {
                    entities {
                      items {
                        id
                      }
                    }
                  }
                }
              }
            }
        """

        return GraphQLRequest<Items<Challenge>>(
            document: document,
            variables: ["entityType": EntityType.challenge.rawValue, "nextToken": nextToken as Any],
            responseType: Items<Challenge>.self,
            decodePath: "listEntityByEntityTypeAndPublishAt"
        )
    }

    static func listChallengeProgressByOwnerAndEndTime(limit: Int? = 1000, nextToken: String? = nil) async -> GraphQLRequest<Items<ChallengeProgress>> {
         let user = await AuthSessionModel.getCurrentUser()

        let document = """
               query ListChallengeProgressByOwnerAndEndTime($owner: String!, $limit: Int, $nextToken: String) {
                 listChallengeProgressByOwnerAndEndTime(
                   owner: $owner,
                   limit: $limit,
                   nextToken: $nextToken,
                   sortDirection: DESC
                 ) {
                   items {
                     id
                     entityId
                     startTime
                     endTime
                     completeTime
                     coinsEarned
                     children {
                       id
                       startTime
                       completeTime
                       entityId
                       coinsEarned
                       children {
                         id
                         completeTime
                         entityId
                       }
                     }
                     owner
                     createdAt
                     updatedAt
                   }
                   nextToken
                 }
               }
               """
        let variables: [String: Any] = [
            "owner":   "\(user?.userId ?? "")" as Any,
            "limit": limit as Any,
            "nextToken": nextToken as Any
        ]

        return GraphQLRequest<Items<ChallengeProgress>>(
            document: document,
            variables: variables,
            responseType: Items<ChallengeProgress>.self,
            decodePath: "listChallengeProgressByOwnerAndEndTime",
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    static func getChallenge(id: String) -> GraphQLRequest<Challenge> {
        let document = """
            query GetChallenge($id: ID!) {
              getEntity(id: $id) {
                id
                entityType
                title
                description
                order
                rootEntityId
                startTime
                validUntil
                visibility
                images {
                  height
                  width
                  imageType
                  url
                }
                socialProof {
                  parentId
                  joinCount
                }
                children {
                  entities {
                    items {
                      id
                      entityType
                      title
                      description
                      order
                      rootEntityId
                      visibility
                      images {
                        height
                        width
                        imageType
                        url
                      }
                      assets {
                        items {
                          id
                          locator
                          title
                          description
                          assetType
                        }
                      }
                      children {
                        entities {
                          items {
                            id
                            entityType
                            title
                            description
                            order
                            rootEntityId
                            visibility
                            images {
                              height
                              width
                              imageType
                              url
                            }
                            assets {
                              items {
                                id
                                locator
                                title
                                description
                                assetType
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
        """

        return GraphQLRequest<Challenge>(
            document: document,
            variables: ["id": id],
            responseType: Challenge.self,
            decodePath: "getEntity"
        )
    }
}
