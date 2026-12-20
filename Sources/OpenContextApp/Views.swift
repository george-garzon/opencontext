import SwiftUI
import AppKit
import ContextCore

private let accent = Color(red:0.22,green:0.56,blue:0.49)
struct PanelView: View {
    @ObservedObject var model: AppModel
    var openSettings: () -> Void
    var body: some View {
        VStack(spacing:0) {
            HStack(spacing:10) {
                Image(systemName:"square.stack.3d.up.fill").font(.system(size:21,weight:.medium)).foregroundStyle(accent).frame(width:38,height:38).background(accent.opacity(0.10),in:RoundedRectangle(cornerRadius:11))
                VStack(alignment:.leading,spacing:3) {
                    Text("OpenContext").font(.system(size:16,weight:.semibold))
                    HStack(spacing:4) { Image(systemName:model.online ? (model.paused ? "pause.circle.fill" : "checkmark.circle.fill") : "exclamationmark.circle"); Text(model.previewMode ? "Preview · fixture data" : model.online ? (model.paused ? "Capture paused" : "Local memory active") : "Service unavailable") }.font(.system(size:11)).foregroundStyle(model.online ? accent : .secondary)
                }
                Spacer()
                Button { model.privacy.toggle() } label: { Image(systemName:model.privacy ? "eye.slash" : "eye") }.help("Toggle privacy mode").accessibilityLabel("Toggle privacy mode")
                Button(action:openSettings) { Image(systemName:"gearshape") }.help("Settings").accessibilityLabel("Open settings")
            }.buttonStyle(.plain).padding(20)
            Picker("View",selection:$model.page) { Text("Overview").tag("Overview"); Text("All Memories").tag("All Memories") }.pickerStyle(.segmented).labelsHidden().padding(.horizontal,20).padding(.bottom,16)
            HStack {
                Image(systemName:"folder").foregroundStyle(accent)
                if model.projects.isEmpty { Text("No project connected").foregroundStyle(.secondary) }
                else { Picker("Project",selection:$model.selectedProject) { ForEach(model.projects) { Text(model.privacy ? "Private project" : $0["name"]).tag($0.id) } }.labelsHidden().onChange(of:model.selectedProject) { _,_ in model.refresh() } }
                Spacer(minLength:4)
                Button { model.authorizeProject() } label: { Image(systemName:"plus.circle") }.buttonStyle(.plain).help("Authorize a project folder").accessibilityLabel("Authorize project")
            }.font(.system(size:12,weight:.medium)).padding(12).background(.quaternary.opacity(0.45),in:RoundedRectangle(cornerRadius:10)).padding(.horizontal,20)
            ScrollView {
                if model.projects.isEmpty { onboarding.padding(20) }
                else if model.page == "Overview" { overview.padding(20) }
                else { memoryList.padding(20) }
            }.frame(minHeight:290,maxHeight:470)
            Divider()
            HStack(spacing:6) {
                Image(systemName:"externaldrive.badge.checkmark").foregroundStyle(accent)
                Text("Local only").font(.system(size:11,weight:.medium))
                Spacer()
                if model.busy { ProgressView().controlSize(.mini) }
                Button { model.run("pause",["paused":!model.paused]) } label: { Label(model.paused ? "Resume capture" : "Pause capture",systemImage:model.paused ? "play" : "pause") }.buttonStyle(.plain).font(.system(size:11)).foregroundStyle(.secondary)
            }.padding(.horizontal,20).padding(.vertical,14)
        }.frame(width:410).background(.regularMaterial).tint(accent)
        .sheet(isPresented:$model.showEditor) { MemoryEditor(model:model,record:model.editor) }
        .sheet(item:$model.setup) { SetupView(model:model,preview:$0) }
        .alert("OpenContext",isPresented:Binding(get:{model.error != nil},set:{if !$0 {model.error=nil}})) { Button("OK") { model.error=nil } } message: { Text(model.error ?? "") }
    }
    var onboarding: some View {
        VStack(spacing:16) {
            Image(systemName:"tray.2").font(.system(size:36,weight:.light)).foregroundStyle(accent).padding(.top,18)
            Text("One memory. Every AI.").font(.system(size:20,weight:.semibold))
            Text("Keep the decisions that matter. Carry project knowledge between your coding tools, privately on your Mac.").font(.system(size:13)).foregroundStyle(.secondary).multilineTextAlignment(.center).lineSpacing(4)
            Button("Connect your first project",action:model.authorizeProject).buttonStyle(.borderedProminent).controlSize(.large)
            Label("No account. No API key. No cloud.",systemImage:"lock.shield").font(.system(size:11)).foregroundStyle(.secondary)
        }.frame(maxWidth:.infinity)
    }
    var overview: some View {
        VStack(alignment:.leading,spacing:22) {
            HStack(spacing:0) {
                stat("\(model.approvedCount)","Approved", "square.stack")
                Divider().frame(height:30)
                stat("\(model.pendingCount)","To review", "tray")
                Divider().frame(height:30)
                stat("\(model.currentIntegrations.count)","Authorized", "point.3.connected.trianglepath.dotted")
            }.padding(.vertical,14).background(.background.opacity(0.5),in:RoundedRectangle(cornerRadius:12))
            if model.pendingCount > 0 {
                VStack(alignment:.leading,spacing:10) {
                    sectionLabel("NEEDS YOUR ATTENTION")
                    Button { model.filter="Suggested"; model.page="All Memories" } label: {
                        HStack(spacing:10) {
                            Image(systemName:"tray.full.fill").foregroundStyle(.orange).frame(width:30,height:32).background(.orange.opacity(0.1),in:RoundedRectangle(cornerRadius:8))
                            VStack(alignment:.leading,spacing:3) { Text("\(model.pendingCount) suggested \(model.pendingCount == 1 ? "memory" : "memories")").font(.system(size:12,weight:.semibold)); Text("Review before sharing with your agents").font(.system(size:10)).foregroundStyle(.secondary) }
                            Spacer(); Image(systemName:"chevron.right").font(.system(size:10,weight:.semibold)).foregroundStyle(.tertiary)
                        }.padding(10).background(.orange.opacity(0.05),in:RoundedRectangle(cornerRadius:10))
                    }.buttonStyle(.plain)
                }
            }
            VStack(alignment:.leading,spacing:6) {
                sectionLabel("CONNECTED AGENTS")
                ForEach(["Claude Code","Codex","Cursor"],id:\.self) { name in
                    let grants = model.currentIntegrations.filter { $0["client"] == name }
                    let seen = grants.contains { !$0["last_seen_at"].isEmpty }
                    Button { if name != "Cursor" { model.prepareIntegration(name) } } label: {
                        HStack(spacing:10) {
                            Text(name == "Claude Code" ? "✳" : name == "Codex" ? "⌘" : "⌁").font(.system(size:20,weight:.medium)).foregroundStyle(name == "Claude Code" ? Color.orange.opacity(0.8) : .primary).frame(width:32,height:32).background(.quaternary.opacity(0.6),in:RoundedRectangle(cornerRadius:8))
                            Text(name).font(.system(size:12,weight:.medium)); Spacer()
                            Text(name == "Cursor" ? "Planned" : seen ? "Tool call observed" : grants.isEmpty ? "Set up" : "Awaiting client").font(.system(size:10)).foregroundStyle(seen ? accent : .secondary)
                            Image(systemName:"chevron.right").font(.system(size:9,weight:.semibold)).foregroundStyle(.tertiary)
                        }.padding(.vertical,5)
                    }.buttonStyle(.plain).disabled(name == "Cursor")
                }
            }
            VStack(alignment:.leading,spacing:10) {
                HStack { sectionLabel("RECENT MEMORIES"); Spacer(); Button { model.editor=nil; model.showEditor=true } label: { Image(systemName:"plus") }.buttonStyle(.plain).accessibilityLabel("New memory") }
                if model.memories.isEmpty {
                    VStack(alignment:.leading,spacing:5) { Text("A fresh start for \(model.projectName)").font(.system(size:12,weight:.medium)); Text("Save a decision or convention. Your agents can propose memories here, too.").font(.system(size:11)).foregroundStyle(.secondary).lineSpacing(3) }.padding(14).frame(maxWidth:.infinity,alignment:.leading).background(.quaternary.opacity(0.35),in:RoundedRectangle(cornerRadius:10))
                    Button("Create a memory") { model.editor=nil; model.showEditor=true }.buttonStyle(.bordered).frame(maxWidth:.infinity)
                } else { ForEach(Array(model.memories.prefix(3))) { memoryRow($0) } }
            }
        }
    }
    var memoryList: some View {
        VStack(alignment:.leading,spacing:12) {
            HStack { Image(systemName:"magnifyingglass").foregroundStyle(.secondary); TextField("Search memories",text:$model.query).textFieldStyle(.plain); if !model.query.isEmpty { Button { model.query="" } label: { Image(systemName:"xmark.circle.fill") }.buttonStyle(.plain) } }.padding(10).background(.background.opacity(0.6),in:RoundedRectangle(cornerRadius:8))
            HStack {
                Picker("Filter",selection:$model.filter) { ForEach(["All","Approved","Suggested","Rejected","Superseded"] + MemoryType.allCases.map { $0.rawValue.capitalized },id:\.self) { Text($0).tag($0) } }.labelsHidden().controlSize(.small)
                Spacer(); Button { model.editor=nil; model.showEditor=true } label: { Label("New",systemImage:"plus") }.controlSize(.small)
            }
            if model.visibleMemories.isEmpty { ContentUnavailableView("No memories",systemImage:"tray",description:Text("Add a memory or change your filters.")).padding(.top,25) }
            ForEach(model.visibleMemories) { memoryRow($0) }
            if model.memories.count == 200 { Text("Showing the 200 most recent memories. Export includes all records.").font(.caption).foregroundStyle(.secondary) }
        }
    }
    func memoryRow(_ record: Record) -> some View {
        Button { model.editor=record; model.showEditor=true } label: {
            VStack(alignment:.leading,spacing:7) {
                HStack { Text(record["type"].replacingOccurrences(of:"_",with:" ").uppercased()).font(.system(size:9,weight:.semibold)).tracking(0.7).foregroundStyle(accent); Spacer(); if record["status"] != "approved" { Text(record["status"].capitalized).font(.system(size:9)).foregroundStyle(.secondary) }; Image(systemName:"chevron.right").font(.system(size:9)).foregroundStyle(.tertiary) }
                Text(model.privacy ? "Memory preview hidden" : record["content"]).font(.system(size:12,weight:.medium)).lineLimit(2).multilineTextAlignment(.leading).lineSpacing(3)
                HStack(spacing:4) { Image(systemName:"clock"); Text(String(record["updated_at"].prefix(10))); Text("·"); Text(record["source"].isEmpty ? "Manual entry" : record["source"]) }.font(.system(size:10)).foregroundStyle(.tertiary)
            }.padding(12).frame(maxWidth:.infinity,alignment:.leading).background(.background.opacity(0.5),in:RoundedRectangle(cornerRadius:10)).overlay(RoundedRectangle(cornerRadius:10).strokeBorder(.quaternary.opacity(0.5)))
        }.buttonStyle(.plain)
    }
    func stat(_ value: String,_ title: String,_ icon: String) -> some View { VStack(spacing:5) { Text(value).font(.system(size:24,weight:.medium,design:.rounded)); Text(title).font(.system(size:10)).foregroundStyle(.secondary) }.frame(maxWidth:.infinity) }
    func sectionLabel(_ text: String) -> some View { Text(text).font(.system(size:9,weight:.semibold)).tracking(1.2).foregroundStyle(.secondary) }
}

struct MemoryEditor: View {
    @ObservedObject var model: AppModel
    let record: Record?
    @Environment(\.dismiss) var dismiss
    @State private var content = ""
    @State private var type = "decision"
    @State private var status = "approved"
    @State private var confirmDelete = false
    @State private var history: [[String:String]] = []
    var body: some View {
        VStack(alignment:.leading,spacing:16) {
            HStack { Image(systemName:"square.and.pencil").foregroundStyle(accent); Text(record == nil ? "New memory" : "Memory details").font(.title3.weight(.semibold)); Spacer(); Button("Done") { dismiss() } }
            Text(model.projectName).font(.caption).foregroundStyle(.secondary)
            HStack { Picker("Type",selection:$type) { ForEach(MemoryType.allCases,id:\.rawValue) { Text($0.rawValue.replacingOccurrences(of:"_",with:" ").capitalized).tag($0.rawValue) } }; Picker("Status",selection:$status) { ForEach(MemoryStatus.allCases,id:\.rawValue) { Text($0.rawValue.capitalized).tag($0.rawValue) } } }
            TextEditor(text:$content).font(.body).frame(height:150).padding(7).background(.background,in:RoundedRectangle(cornerRadius:8)).overlay(RoundedRectangle(cornerRadius:8).strokeBorder(.quaternary))
            Text("\(content.count)/4,000 characters · Never include credentials").font(.caption2).foregroundStyle(.secondary)
            if let record {
                VStack(alignment:.leading,spacing:5) {
                    Text("PROVENANCE").font(.caption2.weight(.semibold)).foregroundStyle(.secondary)
                    Text(record["source"].isEmpty ? "Manual entry" : record["source"]).font(.caption)
                    Text(record["source_reference"]).font(.caption).textSelection(.enabled)
                    Text("Created \(record["created_at"])\nUpdated \(record["updated_at"])").font(.caption2).foregroundStyle(.secondary)
                    Text("Confidence: \(record["confidence"]) · submission heuristic, not proof").font(.caption2).foregroundStyle(.secondary)
                    DisclosureGroup("History (\(history.count))") { ScrollView { ForEach(Array(history.enumerated()),id:\.offset) { _, event in VStack(alignment:.leading) { Text("\(event["action"] ?? "") · \(event["actor"] ?? "") · \(event["timestamp"] ?? "")"); if let detail = event["detail"], !detail.isEmpty { Text(detail).textSelection(.enabled) } }.font(.caption2).frame(maxWidth:.infinity,alignment:.leading) } }.frame(maxHeight:90) }.font(.caption)
                }
                if record["status"] == "suggested" { Label("Review related decisions before approving. Conflicts are not detected automatically in this build.",systemImage:"info.circle").font(.caption).foregroundStyle(.secondary) }
            }
            HStack {
                if let record { Button("Delete",role:.destructive) { confirmDelete=true }.confirmationDialog("Permanently delete this memory and its history?",isPresented:$confirmDelete) { Button("Delete memory",role:.destructive) { model.run("delete",["id":record.id]) { _ in dismiss() } } } }
                Spacer()
                if record?["status"] == "suggested" { Button("Reject") { model.run("review",["id":record!.id,"status":"rejected"]) { _ in dismiss() } } }
                Button(status == "approved" && record?["status"] == "suggested" ? "Approve memory" : "Save memory") { model.save(content:content,type:type,status:status,id:record?.id) }.buttonStyle(.borderedProminent).disabled(content.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty || content.count > 4000 || model.busy)
            }
        }.padding(24).frame(width:500).tint(accent).onAppear {
            content=record?["content"] ?? ""; type=record?["type"] ?? "decision"; status=record?["status"] == "suggested" ? "approved" : record?["status"] ?? "approved"
            if let record { model.run("history",["id":record.id]) { history = $0["events"] as? [[String:String]] ?? [] } }
        }
    }
}

struct SetupView: View {
    @ObservedObject var model: AppModel
    let preview: SetupPreview
    @Environment(\.dismiss) var dismiss
    @State private var authorized = false
    var body: some View {
        VStack(alignment:.leading,spacing:16) {
            Text("Connect \(preview.client)").font(.title2.weight(.semibold))
            Text("Authorize \(model.projectName) only. This client can retrieve approved memories and submit suggestions. It cannot approve or delete records.").font(.callout).foregroundStyle(.secondary)
            Label("Configuration preview · no files changed",systemImage:"doc.text.magnifyingglass").font(.caption.weight(.medium))
            Text(preview.client == "Codex" ? "Add this section to ~/.codex/config.toml:" : "Merge this server into your project's .mcp.json:").font(.caption)
            ScrollView { Text(preview.config).font(.system(size:11,design:.monospaced)).textSelection(.enabled).frame(maxWidth:.infinity,alignment:.leading).padding(12) }.frame(height:150).background(.quaternary.opacity(0.5),in:RoundedRectangle(cornerRadius:8))
            Text("Back up your configuration before editing. To undo, remove the opencontext server entry and revoke the grant below. The credential stays in Keychain; only its account name appears in configuration.").font(.caption).foregroundStyle(.secondary)
            Text("After saving, restart your client and invoke list_projects. An observed call will appear in OpenContext. Client interoperability still needs verification in your installed versions.").font(.caption).foregroundStyle(.secondary)
            HStack { Button("Close") { dismiss() }; Spacer(); if authorized { Label("Project grant created",systemImage:"checkmark.circle.fill").font(.caption).foregroundStyle(accent); Button("Copy configuration") { NSPasteboard.general.clearContents(); NSPasteboard.general.setString(preview.config,forType:.string) } } else { Button("Authorize this project") { model.run("grant",["project_id":model.selectedProject,"client":preview.client,"grant_token":preview.token]) { _ in authorized=true } }.buttonStyle(.borderedProminent) } }
        }.padding(24).frame(width:520).tint(accent)
    }
}

struct SettingsView: View {
    @ObservedObject var model: AppModel
    @State private var deleteProject = false
    var body: some View {
        TabView {
            Form {
                Section("Your workspace") {
                    LabeledContent("Project",value:model.projectName)
                    Button("Authorize a project folder…",action:model.authorizeProject)
                    if !model.selectedProject.isEmpty {
                        Button("Export project as JSON…",action:model.exportProject)
                        Button("Archive project and revoke access") { model.run("archive_project",["project_id":model.selectedProject]) }
                        Button("Delete project and all memories…",role:.destructive) { deleteProject=true }
                    }
                }
                Section("Permissions") {
                    ForEach(model.currentIntegrations) { grant in
                        HStack { VStack(alignment:.leading) { Text(grant["client"]); Text(grant["last_seen_at"].isEmpty ? "No tool call observed" : "Last call: \(grant["last_seen_at"])").font(.caption).foregroundStyle(.secondary) }; Spacer(); Button("Revoke") { model.run("revoke",["id":grant.id]) } }
                    }
                    if model.currentIntegrations.isEmpty { Text("No client has access to this project.").foregroundStyle(.secondary) }
                }
            }.formStyle(.grouped).tabItem { Label("Projects",systemImage:"folder") }
            Form {
                Section("Privacy & capture") {
                    Toggle("Mask project names and memory previews",isOn:$model.privacy)
                    Toggle("Pause agent submissions",isOn:Binding(get:{model.paused},set:{model.run("pause",["paused":$0])}))
                    Text("Pausing blocks new agent proposals. Existing approved memories remain available to authorized clients. Manual editing remains available.").font(.caption).foregroundStyle(.secondary)
                    Text("Memory is stored locally in SQLite, without database encryption. Use macOS account protections and FileVault. No telemetry, transcript reading, remote processing, or automatic approval.").font(.caption).foregroundStyle(.secondary)
                }
                Section("Storage") {
                    Text(Paths().root.path).font(.system(.caption,design:.monospaced)).textSelection(.enabled)
                    Button("Reveal storage folder") { NSWorkspace.shared.open(Paths().root) }
                    Text("History is retained until a memory is deleted. Exports, system backups, and context already shared with providers must be removed separately.").font(.caption).foregroundStyle(.secondary)
                }
            }.formStyle(.grouped).tabItem { Label("Privacy",systemImage:"lock.shield") }
            Form {
                Section("OpenContext 0.1.0 · Development build") {
                    LabeledContent("Local service",value:model.online ? "Available" : "Unavailable")
                    Button("Restart local service",action:model.restart)
                    Text("Closing the panel keeps the service running. Quitting OpenContext stops it; clients receive a recoverable service-unavailable error.").font(.caption).foregroundStyle(.secondary)
                    LabeledContent("Open panel shortcut",value:"⌃⌥Space")
                    Text("Launch at login and automatic updates are not enabled in this development build. Distribution is not signed or notarized.").font(.caption).foregroundStyle(.secondary)
                    Button("Quit OpenContext") { NSApp.terminate(nil) }
                }
            }.formStyle(.grouped).tabItem { Label("General",systemImage:"gearshape") }
        }.padding(12).frame(width:590,height:510).tint(accent)
        .confirmationDialog("Delete this project, its memories, and all access grants?",isPresented:$deleteProject) { Button("Delete project",role:.destructive) { model.run("delete_project",["project_id":model.selectedProject]) } }
        .alert("OpenContext",isPresented:Binding(get:{model.error != nil},set:{if !$0 {model.error=nil}})) { Button("OK") { model.error=nil } } message: { Text(model.error ?? "") }
    }
}
