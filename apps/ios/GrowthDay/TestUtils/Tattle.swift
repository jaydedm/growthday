import Foundation

class Tattle {
    static let instance = Tattle()
    
    private var tales: [Tale] = []
    
    func tell(_ tale: Tale) {
        Tattle.instance.tales.append(tale)
        
        #if DEBUG
        print("\(tale) \n")
        #endif
    }
    
    func getTales() -> [Tale] {
        return Tattle.instance.tales
    }
    
    func clearTales() {
        Tattle.instance.tales.removeAll()
    }
}

struct Tale {
    var name: String
    var properties: [String: Any]?
}
