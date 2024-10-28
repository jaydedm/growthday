import SwiftUI
import Foundation
import Combine

struct CdnImageService {

    static func upload(image: UIImage, to uploadUrl: URL, method: String) async -> Bool {
        guard let imageData = image.jpegData(compressionQuality: 0.7) else {
            print("Failed to convert or resize UIImage to Data")
            return false
        }
        
        var request = URLRequest(url: uploadUrl)
        request.httpMethod = method
        request.httpBody = imageData
        request.setValue("image/jpeg", forHTTPHeaderField: "Content-Type")
        
        do {
            // Perform the upload using URLSession
            let (_, response) = try await URLSession.shared.upload(for: request, from: imageData)
            if let httpResponse = response as? HTTPURLResponse, httpResponse.statusCode == 200 {
                return true
            } else {
                print("Upload failed with response: \(response)")
            }
        } catch {
            print("Failed to upload image: \(error)")
        }
        
        return false
    }
    
}

func ResizeImage(image: UIImage, maxDimension: CGFloat) -> UIImage? {
    let size = image.size
    let aspectRatio = size.width / size.height
    var newSize: CGSize
    
    if aspectRatio > 1 {
        // Landscape
        newSize = CGSize(width: maxDimension, height: maxDimension / aspectRatio)
    } else {
        // Portrait or square
        newSize = CGSize(width: maxDimension * aspectRatio, height: maxDimension)
    }
    
    // Use UIGraphicsImageRenderer for better quality and performance
    let renderer = UIGraphicsImageRenderer(size: newSize)
    let resizedImage = renderer.image { _ in
        image.draw(in: CGRect(origin: .zero, size: newSize))
    }
    
    return resizedImage
}
