import Foundation
import SwiftUI

struct FileUtils {
    /// Extracts the file name from a URL
    static func getFileNameFromUrl(url: String) -> String {
        return url.split(separator: "/").last?.split(separator: "?").first.map(String.init) ?? "Unknown"
    }

}
