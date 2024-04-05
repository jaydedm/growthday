import Foundation

/*
 Must be named GDImage because SwiftUI has a class
 named Image that confuses the compiler
*/

struct GDImage: Codable {
    let url: String
}

struct ImageResponse: Codable {
    let items: [GDImage]
}
