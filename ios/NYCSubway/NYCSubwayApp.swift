import SwiftUI
import WebKit

@main
struct NYCSubwayApp: App {
    var body: some Scene {
        WindowGroup {
            GameView()
                .ignoresSafeArea(.container)
                .statusBarHidden()
                .persistentSystemOverlays(.hidden)
        }
    }
}

private struct GameView: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> GameController { GameController() }
    func updateUIViewController(_ controller: GameController, context: Context) {}
}

final class GameController: UIViewController, WKNavigationDelegate {
    private var game: WKWebView!
    private var photos: [ObjectIdentifier: URL] = [:]

    override func loadView() {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(GameAssets(), forURLScheme: GameAssets.home.scheme!)
        game = WKWebView(frame: .zero, configuration: config)
        game.navigationDelegate = self
        game.isOpaque = false
        game.backgroundColor = .black
        game.scrollView.contentInsetAdjustmentBehavior = .never
        game.scrollView.bounces = false
        game.allowsLinkPreview = false
        #if DEBUG
        game.isInspectable = true
        #endif
        view = game
        game.load(URLRequest(url: GameAssets.home))
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction) async -> WKNavigationActionPolicy {
        guard let url = action.request.url else { return .cancel }
        if url == GameAssets.home { return .allow }
        if action.shouldPerformDownload && url.scheme == "blob" { return .download }
        if action.navigationType == .linkActivated {
            if url.scheme == "https" {
                await UIApplication.shared.open(url)
            } else if url.scheme == GameAssets.home.scheme && url.path == "/licenses/audio.md" {
                let sheet = UIViewController()
                let text = UITextView()
                text.isEditable = false
                text.font = .preferredFont(forTextStyle: .body)
                text.textContainerInset = UIEdgeInsets(top: 30, left: 14, bottom: 20, right: 14)
                text.text = try? String(contentsOf: Bundle.main.resourceURL!.appending(path: "client/licenses/audio.md"), encoding: .utf8)
                sheet.view = text
                sheet.sheetPresentationController?.prefersGrabberVisible = true
                present(sheet, animated: true)
            }
        }
        return .cancel
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        // Never restart the expensive scene automatically after a memory kill.
        let alert = UIAlertController(title: "Trip interrupted",
            message: "The game stopped. Try Low graphics in Settings before starting another trip.",
            preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "Back to map", style: .default) { _ in
            webView.load(URLRequest(url: GameAssets.home))
        })
        present(alert, animated: true)
    }
}

// Hand Photo mode's PNG to the system share sheet without Photos permissions.
extension GameController: WKDownloadDelegate {
    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) {
        download.delegate = self
    }

    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse,
                  suggestedFilename: String) async -> URL? {
        guard response.mimeType == "image/png" else { return nil }
        let file = FileManager.default.temporaryDirectory.appending(path: "Subway-\(UUID()).png")
        photos[ObjectIdentifier(download)] = file
        return file
    }

    func downloadDidFinish(_ download: WKDownload) {
        guard let file = photos.removeValue(forKey: ObjectIdentifier(download)) else { return }
        let sheet = UIActivityViewController(activityItems: [file], applicationActivities: nil)
        sheet.completionWithItemsHandler = { _, _, _, _ in try? FileManager.default.removeItem(at: file) }
        present(sheet, animated: true)
    }

    func download(_ download: WKDownload, didFailWithError error: Error, resumeData: Data?) {
        if let file = photos.removeValue(forKey: ObjectIdentifier(download)) {
            try? FileManager.default.removeItem(at: file)
        }
    }
}
