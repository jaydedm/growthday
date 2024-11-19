import SwiftUI
import AWSPluginsCore
import Amplify
import Foundation

/// AmplifyImageService: Upload, download, and remove images using Amplify Storage.
struct AmplifyImageService {
    
    // Uploads a list of UIImage objects to Amplify Storage and returns their URLs
    static func upload(images: [UIImage], featureName: String, access: StorageAccessLevel) async -> [URL]? {
        var uploadedURLs: [URL] = []
        let now = Date()
        let epochTime = Int(now.timeIntervalSince1970)
        
        for image in images {
            if let url = await _upload(image: image, featureName: featureName, access: access, epochTime: epochTime) {
                uploadedURLs.append(url)
            } else {
                return nil
            }
        }
        
        return uploadedURLs.isEmpty ? nil : uploadedURLs
    }
    
    // Private function to upload a single UIImage
    private static func _upload(image: UIImage, featureName: String, access: StorageAccessLevel, epochTime: Int) async -> URL? {
        // Convert UIImage to JPEG data
        guard let imageData = image.jpegData(compressionQuality: 0.75) else {
            print("Failed to convert UIImage to Data")
            return nil
        }
        let fileName = UUID().uuidString.lowercased() + ".jpg"
        do {
            // Create an upload task
            let uploadTask = Amplify.Storage.uploadData(
                path: .fromIdentityID { identityId in
                    return "\(access.rawValue)/\(identityId)/\(featureName)/\(Date().formatted(as: "yyyy"))/\(Date().formatted(as: "MM"))/\(epochTime)-\(fileName)"
                },
                data: imageData,
                options: .init(
                    pluginOptions: [
                        "useAccelerateEndpoint": true
                    ]
                )
            )
            
            // Monitor the progress of the upload task
            for await progress in await uploadTask.progress {
                print("Progress: \(progress)")
            }
            
            // Get the result of the upload task
            let result = try await uploadTask.value
            if let url = URL(string: result) {
                return url
            }
            
        } catch {
            print("Failed to fetch identity ID or upload image: \(error)")
        }
        return nil
    }
    
    /// Downloads an image from Amplify Storage
    static func download(path: String) async -> UIImage? {
        // Create a download task
        let task = Amplify.Storage.downloadData(
            path: .fromString(path),
            options: .init(
                pluginOptions: [
                    "useAccelerateEndpoint": true
                ]
            )
        )
        if let data = try? await task.value {
            return UIImage(data: data)
        } else {
            return nil
        }
    }
    
    /// Downloads an image from Amplify Storage using the s3Key
    static func download(key: String) async -> UIImage? {
        let task = Amplify.Storage.downloadData(
            path: .fromString(key),
            options: .init(
                pluginOptions: [
                    "useAccelerateEndpoint": true
                ]
            )
        )
        
        if let data = try? await task.value {
            return UIImage(data: data)
        } else {
            return nil
        }
    }
    
    // Removes an image from Amplify Storage
    static func remove(path: String) async {
        let _ = try? await Amplify.Storage.remove(path: .fromString(path))
    }
}
