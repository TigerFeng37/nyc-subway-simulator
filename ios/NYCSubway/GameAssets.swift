import WebKit

// Keep Vite imports, /data fetches and Three.js textures on one offline origin.
// A file URL would resolve root-relative URLs outside the app's client folder.
final class GameAssets: NSObject, WKURLSchemeHandler {
    static let home = URL(string: "nycsubway://localhost/")!
    private let root = Bundle.main.resourceURL!.appending(path: "client").resolvingSymlinksInPath()
    private var requests: [ObjectIdentifier: Task<Void, Never>] = [:]

    private static let types = [
        "html": "text/html", "js": "text/javascript", "css": "text/css",
        "json": "application/json", "svg": "image/svg+xml", "webp": "image/webp",
        "jpg": "image/jpeg", "png": "image/png", "wav": "audio/wav",
        "woff2": "font/woff2", "woff": "font/woff", "glb": "model/gltf-binary",
        "txt": "text/plain", "md": "text/plain"
    ]

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url, url.host == Self.home.host else {
            task.didFailWithError(URLError(.badURL))
            return
        }
        let path = url.path(percentEncoded: false)
        let file = root.appending(path: path == "/" ? "index.html" : path)
            .standardizedFileURL.resolvingSymlinksInPath()
        guard file.path.hasPrefix(root.path + "/") else {
            task.didFailWithError(URLError(.noPermissionsToReadFile))
            return
        }

        let key = ObjectIdentifier(task)
        requests[key] = Task {
            defer { requests[key] = nil }
            do {
                let data = try await Task.detached {
                    try Data(contentsOf: file, options: .mappedIfSafe)
                }.value
                // WebKit forbids callbacks after stop. Check on the main actor,
                // with no suspension point before delivering the response.
                guard !Task.isCancelled else { return }
                let headers = [
                    "Content-Type": Self.types[file.pathExtension] ?? "application/octet-stream",
                    "Content-Length": String(data.count)
                ]
                task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: nil, headerFields: headers)!)
                task.didReceive(data)
                task.didFinish()
            } catch {
                if !Task.isCancelled { task.didFailWithError(error) }
            }
        }
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {
        requests.removeValue(forKey: ObjectIdentifier(task))?.cancel()
    }
}
