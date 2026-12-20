import AppKit
import SwiftUI
import ContextCore

struct Record: Identifiable, Equatable {
    let values: [String:String]
    var id: String { self["id"] }
    subscript(_ key: String) -> String { values[key] ?? "" }
}
@MainActor final class AppModel: ObservableObject {
    @Published var previewMode = false
    @Published var projects: [Record] = []
    @Published var memories: [Record] = []
    @Published var integrations: [Record] = []
    @Published var selectedProject = ""
    @Published var page = "Overview"
    @Published var paused = false
    @Published var online = false
    @Published var busy = false
    @Published var error: String?
    @Published var privacy = UserDefaults.standard.bool(forKey: "privacy") { didSet { UserDefaults.standard.set(privacy, forKey:"privacy") } }
    @Published var query = "" { didSet { searchWork?.cancel(); let work = DispatchWorkItem { [weak self] in self?.refresh() }; searchWork=work; DispatchQueue.main.asyncAfter(deadline:.now()+0.3,execute:work) } }
    @Published var approvedCount = 0
    @Published var pendingCount = 0
    private var searchWork: DispatchWorkItem?
    @Published var filter = "All"
    @Published var editor: Record?
    @Published var showEditor = false
    @Published var setup: SetupPreview?
    private var process: Process?
    private var client: ServiceClient?
    private var timer: Timer?
    var pending: [Record] { memories.filter { $0["status"] == "suggested" } }
    var approved: [Record] { memories.filter { $0["status"] == "approved" } }
    var projectName: String { privacy ? "Private project" : projects.first(where: { $0.id == selectedProject })?["name"] ?? "Choose a project" }
    var currentIntegrations: [Record] { integrations.filter { $0["project_id"] == selectedProject && $0["enabled"] == "1" } }
    var visibleMemories: [Record] { memories.filter { (filter == "All" || $0["status"] == filter.lowercased() || $0["type"] == filter.lowercased()) } }
    func start() {
        do {
            let token = try Credentials.token(account:"owner",create:true)
            client = ServiceClient(token:token)
            let executable = URL(fileURLWithPath:CommandLine.arguments[0]).deletingLastPathComponent().appendingPathComponent("opencontext-service")
            let task = Process(); task.executableURL = executable
            var environment = ProcessInfo.processInfo.environment; environment["OPENCONTEXT_OWNER_TOKEN"] = token; environment["OPENCONTEXT_PARENT_PID"] = String(ProcessInfo.processInfo.processIdentifier); task.environment = environment
            task.standardOutput = FileHandle.nullDevice; task.standardError = FileHandle.nullDevice
            try task.run(); process = task
            DispatchQueue.main.asyncAfter(deadline:.now()+0.5) { self.refresh() }
            timer = Timer.scheduledTimer(withTimeInterval:5,repeats:true) { [weak self] _ in Task { @MainActor in self?.refresh(silent:true) } }
        } catch { self.error = error.localizedDescription }
    }
    func stop() { timer?.invalidate(); if process?.isRunning == true { process?.terminate(); process?.waitUntilExit() }; process = nil }
    func restart() { stop(); start() }
    func refresh(silent: Bool = false) { run(nil,silent:silent) }
    func run(_ action: String?, _ params: [String:Any] = [:], silent: Bool = false, completion: (([String:Any]) -> Void)? = nil) {
        guard let client, !busy else { return }; busy = true
        let project = selectedProject
        let searchQuery = query
        DispatchQueue.global(qos:.userInitiated).async {
            do {
                let result = try action.map { try client.call($0,params) } ?? [:]
                let status = try client.call("status")
                let projects = (try client.call("projects")["projects"] as? [[String:String]] ?? []).map { Record(values:$0) }
                let selected = projects.contains(where: { $0.id == project }) ? project : projects.first?.id ?? ""
                let memories = selected.isEmpty ? [] : (try client.call("memories",["project_id":selected,"limit":200,"query":searchQuery])["memories"] as? [[String:String]] ?? []).map { Record(values:$0) }
                let counts = selected.isEmpty ? [] : (try client.call("stats",["project_id":selected])["counts"] as? [[String:String]] ?? [])
                let grants = (try client.call("grants")["integrations"] as? [[String:String]] ?? []).map { Record(values:$0) }
                DispatchQueue.main.async {
                    self.approvedCount = Int(counts.first { $0["status"] == "approved" }?["count"] ?? "0") ?? 0; self.pendingCount = Int(counts.first { $0["status"] == "suggested" }?["count"] ?? "0") ?? 0
                    self.projects = projects; self.selectedProject = selected; self.memories = memories; self.integrations = grants
                    self.paused = status["paused"] as? Bool ?? false; self.online = true; self.busy = false
                    completion?(result)
                }
            } catch { DispatchQueue.main.async { self.busy = false; if action == nil { self.online = false }; if !silent { self.error = error.localizedDescription } } }
        }
    }
    func authorizeProject() {
        let panel = NSOpenPanel(); panel.canChooseDirectories = true; panel.canChooseFiles = false; panel.prompt = "Authorize project"; panel.message = "OpenContext will isolate memories for this folder. Files and conversations are never read automatically."
        if panel.runModal() == .OK, let url = panel.url { run("create_project",["name":url.lastPathComponent,"root":url.path]) { result in self.selectedProject = result["id"] as? String ?? ""; self.refresh() } }
    }
    func save(content: String, type: String, status: String, id: String?) {
        var params: [String:Any] = ["project_id":selectedProject,"content":content,"type":type,"status":status]
        if let id { params["id"] = id }
        run("save",params) { result in
            if result["duplicate"] as? Bool == true { self.error = "This memory already exists in the project." }
            else { self.showEditor = false; self.editor = nil }
        }
    }
    func prepareIntegration(_ name: String) {
        do {
            let account = "grant-" + UUID().uuidString
            let token = try Credentials.token(account:account,create:true)
            let cli = URL(fileURLWithPath:CommandLine.arguments[0]).deletingLastPathComponent().appendingPathComponent("opencontext").path
            let arguments = ["mcp","serve","--grant",account]
            let config: String
            if name == "Claude Code" {
                config = JSON.string(["mcpServers":["opencontext":["command":cli,"args":arguments]]])
            } else {
                config = "[mcp_servers.opencontext]\ncommand = \(JSON.string([cli]).dropFirst().dropLast())\nargs = \(JSON.string(arguments))"
            }
            setup = SetupPreview(client:name,account:account,token:token,config:config)
        } catch { self.error = error.localizedDescription }
    }
    func exportProject() {
        let panel = NSSavePanel(); panel.nameFieldStringValue = "opencontext-export.json"; panel.allowedContentTypes = [.json]
        if panel.runModal() == .OK, let url = panel.url { run("export",["project_id":selectedProject]) { value in
            do { try JSON.data(value).write(to:url,options:.atomic) } catch { self.error = error.localizedDescription }
        } }
    }
}
struct SetupPreview: Identifiable { let id = UUID(); let client: String; let account: String; let token: String; let config: String }
