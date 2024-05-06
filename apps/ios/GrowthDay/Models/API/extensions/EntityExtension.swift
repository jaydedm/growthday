import Foundation

/* 
  This extension allows more concrete models like Course to be able to 
  inherit from Entity and be used to create shelves with multiple types.
  Ex. Recently Played
*/

extension Entity: Searchable {
    var imageUrl: URL? {
        if let url = images?.first?.url {
            return URL(string: url)
        } else {
            return nil
        }
    }
    
    func action(context: SearchContext) {
        print("Entity action not implemented")
    }
}
