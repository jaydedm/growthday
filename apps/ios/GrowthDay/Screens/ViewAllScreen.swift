import SwiftUI
import Amplify

struct ViewAllScreen: View {
    var entityType: EntityType
    var title: String {
        switch entityType {
        case .replay:
            return "All Replays"
        case .course:
            return "All Courses"
        default:
            return ""
        }
    }
    
    var body: some View {
        Feed(entityType)
            .navigationTitle(title)
    }
}

struct Feed: View {
    var feedModel: FeedModel
    
    init(_ entityType: EntityType) {
        self.feedModel = FeedModel(entityType)
    }
    
    var body: some View {
        ScrollView(showsIndicators: false) {
            LazyVStack(alignment: .leading) {
//                ForEach(Array(feedModel.feedItems.enumerated()), id: \.element.id) { index, item in
//                    SearchCard(item: item)
//                        .onAppear {
//                            if index == feedModel.feedItems.count - 2 {
//                                Task {
//                                    await feedModel.fetchFeedItems()
//                                }
//                            }
//                        }
//                        .padding(.bottom, 8)
//                }
            }.padding()
        }
    }
}

@Observable class FeedModel {
    var entityType: EntityType
    var feedItems: [any Searchable]
    var nextToken: String?
    var total: Int?
    var document = """
        query feedQuery($limit: Int = 15, $entityType: String!, $nextToken: String = null) {
          searchEntities(limit: $limit, filter: {entityType: {eq: $entityType}}, sort: {field: title, direction: asc}, nextToken: $nextToken) {
            items {
              id
              slugId
              title
              description
              entityType
              entityVisibility
              order
              images(filter: {imageType: {eq: BACKGROUND}}) {
                items {
                  id
                  url
                  imageType
                }
              }
              playbackContents(filter: {assetType: {eq: WISTIA_ID}}) {
                items {
                  locator
                  id
                  title
                  entityId
                  assetType
                }
              }
              children {
                items {
                  id
                  slugId
                  title
                  description
                  entityType
                  entityVisibility
                  order
                  images(filter: {imageType: {eq: BACKGROUND}}) {
                    items {
                      id
                      url
                      imageType
                    }
                  }
                  playbackContents(filter: {assetType: {eq: WISTIA_ID}}) {
                    items {
                      locator
                      id
                      title
                      entityId
                      assetType
                    }
                  }
                  children {
                    items {
                      id
                      slugId
                      title
                      description
                      entityType
                      entityVisibility
                      order
                      images(filter: {imageType: {eq: BACKGROUND}}) {
                        items {
                          id
                          url
                          imageType
                        }
                      }
                      playbackContents(filter: {assetType: {eq: WISTIA_ID}}) {
                        items {
                          locator
                          id
                          title
                          entityId
                          assetType
                        }
                      }
                    }
                  }
                }
              }
            }
            nextToken
            total
          }
        }
        """
    
    init(_ entityType: EntityType) {
        self.entityType = entityType
        self.feedItems = []
        
        Task {
            await fetchFeedItems()
        }
    }
    
    func fetchFeedItems() async {
        var entityQueryType: String = ""
        switch self.entityType {
        case .course:
            entityQueryType = "COURSE"
        case .replay:
            entityQueryType = "REPLAY"
        default:
            return
        }
        
//        do {
//            let request = GraphQLRequest<SearchResponse>(
//                document: document,
//                variables: ["entityType": entityQueryType, "limit": 30, "nextToken": self.nextToken as Any],
//                responseType: SearchResponse.self
//            )
//            
//            let response = try await Amplify.API.query(request: request)
//            
//            switch response {
//            case .success(let response):
//                DispatchQueue.main.async { [weak self] in
//                    if response.searchEntities.items.isEmpty {
//                        return
//                    }
                    
//                    response.searchEntities.items.forEach {item in
//                        switch item.entityType {
//                        case .replay:
//                            self?.feedItems.append(Replay(item))
//                        case .course:
//                            self?.feedItems.append(Course(item))
//                        default:
//                            self?.feedItems.append(item)
//                        }
//                    }

//                    self?.total = response.searchEntities.total
//                    self?.nextToken = response.searchEntities.nextToken
//                }
//            case .failure(let errorMessage):
//                print("Failed SearchMediaQuery: \(errorMessage)")
//            }
//        } catch let error {
//            print("Error unwrapping SearchMediaQuery response: \(error)")
//        }
    }
}
