import SwiftUI
import AppKit
import ContextCore

/// Native macOS look: system font, system colors, light/dark adaptive surfaces.
enum Theme {
    static let accent = Color(nsColor:.systemBlue)
    static let attention = Color(nsColor:.systemOrange)
    static let panelBody = Color(nsColor:.windowBackgroundColor)
    static let cardFill = Color(nsColor:.quaternarySystemFill)
    static let hairline = adaptive(light:NSColor(white:0,alpha:0.05),dark:NSColor(white:1,alpha:0.06))
    static let controlFill = adaptive(light:NSColor(white:0,alpha:0.06),dark:NSColor(white:1,alpha:0.1))
    static let segmentThumb = adaptive(light:.white,dark:NSColor(white:1,alpha:0.18))
    static let radius: CGFloat = 12
    static let margin: CGFloat = 14
    static var card: RoundedRectangle { RoundedRectangle(cornerRadius:radius,style:.continuous) }
    private static func adaptive(light: NSColor, dark: NSColor) -> Color {
        Color(nsColor:NSColor(name:nil) { $0.bestMatch(from:[.aqua,.darkAqua]) == .darkAqua ? dark : light })
    }
}
private let accent = Theme.accent
/// Shared sizing for the menu-bar panel and the sheets it presents.
enum PanelMetrics {
    static let width: CGFloat = 380
    /// Tab switcher, project bar and footer around the panel's scrolling content.
    static let chrome: CGFloat = 150
    /// Never taller than 85% of the screen below the menu bar, and 640pt at most.
    static var maxHeight: CGFloat { min(640, floor((NSScreen.main?.visibleFrame.height ?? 800) * 0.85)) }
}
/// A scroll view as tall as its content, up to maxHeight; it scrolls only beyond that.
struct FittingScrollView<Content: View>: View {
    let maxHeight: CGFloat
    @ViewBuilder var content: Content
    @State private var height: CGFloat = 0
    var body: some View {
        ScrollView { content.onGeometryChange(for:CGFloat.self) { $0.size.height } action: { height = $0 } }
            .scrollBounceBehavior(.basedOnSize).scrollIndicators(.never)
            .frame(height:min(max(height,1),maxHeight))
    }
}
extension View {
    func card() -> some View {
        background { Theme.card.fill(Theme.cardFill).overlay { Theme.card.strokeBorder(Theme.hairline,lineWidth:0.5) } }
    }
}
/// Capsule tab switcher with a sliding thumb.
struct CapsuleSegments: View {
    let options: [String]
    @Binding var selection: String
    @Namespace private var thumb
    var body: some View {
        HStack(spacing:0) {
            ForEach(options,id:\.self) { option in
                let selected = option == selection
                Button { withAnimation(.snappy(duration:0.22)) { selection = option } } label: {
                    Text(option).font(.body.weight(selected ? .medium : .regular)).foregroundStyle(selected ? .primary : .secondary)
                        .frame(maxWidth:.infinity).frame(height:28).contentShape(Capsule())
                        .background { if selected { Capsule().fill(Theme.segmentThumb).shadow(color:.black.opacity(0.08),radius:1.5,y:0.5).matchedGeometryEffect(id:"thumb",in:thumb) } }
                }.buttonStyle(.plain).accessibilityAddTraits(selected ? .isSelected : [])
            }
        }.padding(3).background(Capsule().fill(Theme.controlFill))
    }
}
/// Round icon button used in the footer.
struct CircleIconButton: View {
    let symbol: String; let label: String; let action: () -> Void
    @State private var hover = false
    var body: some View {
        Button(action:action) {
            Image(systemName:symbol).font(.system(size:13,weight:.medium)).foregroundStyle(.primary.opacity(0.8))
                .frame(width:30,height:30).background(Circle().fill(Theme.controlFill.opacity(hover ? 1.6 : 1)))
        }.buttonStyle(.plain).onHover { hover = $0 }.help(label).accessibilityLabel(label)
    }
}
struct PanelView: View {
    @ObservedObject var model: AppModel
    var openSettings: () -> Void
    /// Reports the panel's natural height so the hosting window can follow it.
    var onHeightChange: (CGFloat) -> Void = { _ in }
    var body: some View {
        VStack(spacing:0) {
            if !model.projects.isEmpty {
                CapsuleSegments(options:["Overview","All Memories"],selection:$model.page)
                    .padding(.horizontal,Theme.margin).padding(.top,Theme.margin).padding(.bottom,10)
                projectBar.padding(.horizontal,Theme.margin)
            }
            FittingScrollView(maxHeight:PanelMetrics.maxHeight-PanelMetrics.chrome) {
                Group {
                    if model.projects.isEmpty { onboarding }
                    else if model.page == "Overview" { overview }
                    else { memoryList }
                }.padding(Theme.margin).frame(maxWidth:.infinity,alignment:.leading)
            }
            footer
        }.frame(width:PanelMetrics.width).background(Theme.panelBody).tint(accent)
        .fixedSize(horizontal:false,vertical:true)
        .onGeometryChange(for:CGFloat.self) { $0.size.height } action: { onHeightChange($0) }
        .frame(maxHeight:.infinity,alignment:.top)
        .sheet(isPresented:$model.showEditor) { MemoryEditor(model:model,record:model.editor) }
        .sheet(item:$model.setup) { SetupView(model:model,preview:$0) }
        .alert("OpenContext",isPresented:Binding(get:{model.error != nil},set:{if !$0 {model.error=nil}})) { Button("OK") { model.error=nil } } message: { Text(model.error ?? "") }
    }
    var statusText: String { model.previewMode ? "Preview · fixture data" : model.online ? (model.paused ? "Capture paused" : "Local memory active") : "Service unavailable" }
    var statusColor: Color { !model.online ? .secondary : model.paused ? Theme.attention : Color(nsColor:.systemGreen) }
    var footer: some View {
        HStack(spacing:8) {
            Circle().fill(statusColor).frame(width:7,height:7)
            Text(statusText).font(.callout).foregroundStyle(.secondary)
            if model.busy { ProgressView().controlSize(.mini) }
            Spacer()
            CircleIconButton(symbol:model.privacy ? "eye.slash" : "eye",label:"Toggle privacy mode") { model.privacy.toggle() }
            CircleIconButton(symbol:model.paused ? "play.fill" : "pause.fill",label:model.paused ? "Resume capture" : "Pause capture") { model.run("pause",["paused":!model.paused]) }
            CircleIconButton(symbol:"ellipsis",label:"Open settings",action:openSettings)
        }.padding(.horizontal,Theme.margin+2).padding(.vertical,10)
        .overlay(alignment:.top) { Rectangle().fill(Theme.hairline).frame(height:1) }
    }
    var projectBar: some View {
        HStack(spacing:8) {
            Image(systemName:"folder.fill").foregroundStyle(accent)
            Picker("Project",selection:$model.selectedProject) { ForEach(model.projects) { Text(model.privacy ? "Private project" : $0["name"]).tag($0.id) } }
                .labelsHidden().pickerStyle(.menu).buttonStyle(.borderless).fixedSize().onChange(of:model.selectedProject) { _,_ in model.refresh() }
            Spacer(minLength:4)
            Button { model.authorizeProject() } label: { Image(systemName:"plus").font(.system(size:12,weight:.semibold)).foregroundStyle(.secondary).frame(width:24,height:24) }
                .buttonStyle(.plain).help("Authorize a project folder").accessibilityLabel("Authorize project")
        }.font(.body.weight(.medium)).padding(.leading,12).padding(.trailing,6).padding(.vertical,7).card()
    }
    var onboarding: some View {
        VStack(spacing:14) {
            LogoMark(height:28).foregroundStyle(.primary).padding(.top,24)
            Text("One memory. Every AI.").font(.title3.weight(.semibold))
            Text("Keep the decisions that matter. Carry project knowledge between your coding tools, privately on your Mac.").font(.callout).foregroundStyle(.secondary).multilineTextAlignment(.center)
            Button("Connect your first project",action:model.authorizeProject).buttonStyle(.borderedProminent).controlSize(.large).padding(.top,4)
            Label("No account. No API key. No cloud.",systemImage:"lock.shield").font(.subheadline).foregroundStyle(.secondary)
        }.frame(maxWidth:.infinity)
    }
    var overview: some View {
        VStack(alignment:.leading,spacing:18) {
            HStack(spacing:0) {
                stat("\(model.approvedCount)","Approved")
                Divider().frame(height:28)
                stat("\(model.pendingCount)","To review")
                Divider().frame(height:28)
                stat("\(model.currentIntegrations.count)","Authorized")
            }.padding(.vertical,12).card()
            if model.pendingCount > 0 {
                section("Needs review") {
                    Button { model.filter="Suggested"; model.page="All Memories" } label: {
                        row(symbol:"tray.full",tint:Theme.attention,title:"\(model.pendingCount) suggested \(model.pendingCount == 1 ? "memory" : "memories")",subtitle:"Review before sharing with your agents") {
                            Text("Review").font(.body.weight(.medium)).foregroundStyle(Theme.attention)
                        }
                    }.buttonStyle(.plain)
                }
            }
            section("Agents") {
                VStack(spacing:0) {
                    ForEach(["Claude Code","Codex","Cursor"],id:\.self) { name in
                        let grants = model.currentIntegrations.filter { $0["client"] == name }
                        let seen = grants.contains { !$0["last_seen_at"].isEmpty }
                        Button { if name != "Cursor" { model.prepareIntegration(name) } } label: {
                            row(symbol:name == "Claude Code" ? "asterisk" : name == "Codex" ? "terminal" : "cursorarrow.rays",tint:.secondary,title:name,
                                subtitle:name == "Cursor" ? "Planned" : seen ? "Tool call observed" : grants.isEmpty ? "Not connected" : "Awaiting client") {
                                if name != "Cursor" { Text(grants.isEmpty ? "Set up" : seen ? "Connected" : "Authorized").foregroundStyle(seen ? accent : .secondary) }
                            }
                        }.buttonStyle(.plain).disabled(name == "Cursor").opacity(name == "Cursor" ? 0.55 : 1)
                    }
                }
            }
            section("Recent",trailing:{ Button { model.editor=nil; model.showEditor=true } label: { Image(systemName:"plus").font(.system(size:12,weight:.semibold)) }.buttonStyle(.plain).foregroundStyle(.secondary).accessibilityLabel("New memory") }) {
                if model.memories.isEmpty {
                    VStack(alignment:.leading,spacing:4) {
                        Text("A fresh start for \(model.projectName)").font(.body.weight(.medium))
                        Text("Save a decision or convention. Your agents can propose memories here, too.").font(.subheadline).foregroundStyle(.secondary)
                    }.padding(12).frame(maxWidth:.infinity,alignment:.leading).card()
                    Button("Create a memory") { model.editor=nil; model.showEditor=true }.buttonStyle(.bordered).frame(maxWidth:.infinity)
                } else { VStack(spacing:8) { ForEach(Array(model.memories.prefix(3))) { memoryRow($0) } } }
            }
        }
    }
    var memoryList: some View {
        VStack(alignment:.leading,spacing:12) {
            HStack(spacing:6) {
                Image(systemName:"magnifyingglass").foregroundStyle(.secondary)
                TextField("Search memories",text:$model.query).textFieldStyle(.plain)
                if !model.query.isEmpty { Button { model.query="" } label: { Image(systemName:"xmark.circle.fill").foregroundStyle(.tertiary) }.buttonStyle(.plain).accessibilityLabel("Clear search") }
            }.padding(.horizontal,10).padding(.vertical,8).card()
            HStack {
                Picker("Filter",selection:$model.filter) { ForEach(["All","Approved","Suggested","Rejected","Superseded"] + MemoryType.allCases.map { $0.rawValue.capitalized },id:\.self) { Text($0).tag($0) } }
                    .labelsHidden().pickerStyle(.menu).buttonStyle(.borderless).fixedSize()
                Spacer()
                Button { model.editor=nil; model.showEditor=true } label: { Label("New",systemImage:"plus") }.controlSize(.small)
            }
            if model.visibleMemories.isEmpty { ContentUnavailableView("No memories",systemImage:"tray",description:Text("Add a memory or change your filters.")).padding(.top,25) }
            ForEach(model.visibleMemories) { memoryRow($0) }
            if model.memories.count == 200 { Text("Showing the 200 most recent memories. Export includes all records.").font(.caption).foregroundStyle(.secondary) }
        }
    }
    func memoryRow(_ record: Record) -> some View {
        Button { model.editor=record; model.showEditor=true } label: {
            VStack(alignment:.leading,spacing:6) {
                HStack(spacing:6) {
                    tag(record["type"].replacingOccurrences(of:"_",with:" ").capitalized)
                    if record["status"] != "approved" { tag(record["status"].capitalized,tint:record["status"] == "suggested" ? Theme.attention : .secondary) }
                    Spacer()
                    Text(String(record["updated_at"].prefix(10))).font(.subheadline).foregroundStyle(.tertiary).monospacedDigit()
                }
                Text(model.privacy ? "Memory preview hidden" : record["content"]).font(.body).lineLimit(2).multilineTextAlignment(.leading).foregroundStyle(.primary)
                Text(record["source"].isEmpty ? "Manual entry" : record["source"]).font(.subheadline).foregroundStyle(.secondary)
            }.padding(12).frame(maxWidth:.infinity,alignment:.leading).card().contentShape(Theme.card)
        }.buttonStyle(.plain)
    }
    func row<Trailing: View>(symbol: String, tint: Color, title: String, subtitle: String, @ViewBuilder trailing: () -> Trailing) -> some View {
        HStack(spacing:11) {
            Image(systemName:symbol).font(.system(size:14,weight:.medium)).foregroundStyle(tint)
                .frame(width:34,height:34).background(Circle().fill(Theme.controlFill))
            VStack(alignment:.leading,spacing:1) {
                Text(title).font(.body).foregroundStyle(.primary)
                Text(subtitle).font(.subheadline).foregroundStyle(.secondary)
            }
            Spacer(minLength:8)
            trailing()
        }.padding(.vertical,5).contentShape(Rectangle())
    }
    func section<Content: View, Trailing: View>(_ title: String, @ViewBuilder trailing: () -> Trailing = { EmptyView() }, @ViewBuilder content: () -> Content) -> some View {
        VStack(alignment:.leading,spacing:6) {
            HStack { Text(title).font(.subheadline.weight(.semibold)).foregroundStyle(.secondary); Spacer(); trailing() }
            content()
        }
    }
    func tag(_ text: String, tint: Color = .secondary) -> some View {
        Text(text).font(.caption.weight(.medium)).foregroundStyle(tint).padding(.horizontal,6).padding(.vertical,2)
            .background(RoundedRectangle(cornerRadius:5,style:.continuous).fill(Theme.controlFill))
    }
    func stat(_ value: String,_ title: String) -> some View {
        VStack(spacing:2) { Text(value).font(.title2.weight(.semibold)).monospacedDigit(); Text(title).font(.subheadline).foregroundStyle(.secondary) }.frame(maxWidth:.infinity)
    }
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
        VStack(alignment:.leading,spacing:0) {
            VStack(alignment:.leading,spacing:2) {
                HStack { Text(record == nil ? "New memory" : "Memory details").font(.headline); Spacer(); Button("Done") { dismiss() } }
                Text(model.projectName).font(.subheadline).foregroundStyle(.secondary)
            }.padding([.horizontal,.top],18).padding(.bottom,12)
            FittingScrollView(maxHeight:PanelMetrics.maxHeight-130) { VStack(alignment:.leading,spacing:14) {
            Picker("Type",selection:$type) { ForEach(MemoryType.allCases,id:\.rawValue) { Text($0.rawValue.replacingOccurrences(of:"_",with:" ").capitalized).tag($0.rawValue) } }
            Picker("Status",selection:$status) { ForEach(MemoryStatus.allCases,id:\.rawValue) { Text($0.rawValue.capitalized).tag($0.rawValue) } }
            TextEditor(text:$content).font(.body).scrollContentBackground(.hidden).frame(height:130).padding(7).card()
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
            }.padding(.horizontal,18).padding(.bottom,4) }
            HStack {
                if let record { Button("Delete",role:.destructive) { confirmDelete=true }.confirmationDialog("Permanently delete this memory and its history?",isPresented:$confirmDelete) { Button("Delete memory",role:.destructive) { model.run("delete",["id":record.id]) { _ in dismiss() } } } }
                Spacer()
                if record?["status"] == "suggested" { Button("Reject") { model.run("review",["id":record!.id,"status":"rejected"]) { _ in dismiss() } } }
                Button(status == "approved" && record?["status"] == "suggested" ? "Approve memory" : "Save memory") { model.save(content:content,type:type,status:status,id:record?.id) }.buttonStyle(.borderedProminent).disabled(content.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty || content.count > 4000 || model.busy)
            }.padding(18).overlay(alignment:.top) { Rectangle().fill(Theme.hairline).frame(height:1) }
        }.frame(width:PanelMetrics.width).background(Theme.panelBody).tint(accent).onAppear {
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
        VStack(alignment:.leading,spacing:0) {
            Text("Connect \(preview.client)").font(.headline).padding([.horizontal,.top],18).padding(.bottom,12)
            FittingScrollView(maxHeight:PanelMetrics.maxHeight-120) { VStack(alignment:.leading,spacing:14) {
            Text("Authorize \(model.projectName) only. This client can retrieve approved memories and submit suggestions. It cannot approve or delete records.").font(.callout).foregroundStyle(.secondary)
            Label("Configuration preview · no files changed",systemImage:"doc.text.magnifyingglass").font(.caption.weight(.medium))
            Text(preview.client == "Codex" ? "Add this section to ~/.codex/config.toml:" : "Merge this server into your project's .mcp.json:").font(.caption)
            ScrollView(.horizontal) { Text(preview.config).font(.system(size:11,design:.monospaced)).textSelection(.enabled).fixedSize().padding(12) }.frame(maxWidth:.infinity,alignment:.leading).card()
            Text("Back up your configuration before editing. To undo, remove the opencontext server entry and revoke the grant below. The credential stays in Keychain; only its account name appears in configuration.").font(.caption).foregroundStyle(.secondary)
            Text("After saving, restart your client and invoke list_projects. An observed call will appear in OpenContext. Client interoperability still needs verification in your installed versions.").font(.caption).foregroundStyle(.secondary)
            }.padding(.horizontal,18).padding(.bottom,4) }
            HStack { Button("Close") { dismiss() }; Spacer(); if authorized { Label("Project grant created",systemImage:"checkmark.circle.fill").font(.caption).foregroundStyle(accent); Button("Copy configuration") { NSPasteboard.general.clearContents(); NSPasteboard.general.setString(preview.config,forType:.string) } } else { Button("Authorize this project") { model.run("grant",["project_id":model.selectedProject,"client":preview.client,"grant_token":preview.token]) { _ in authorized=true } }.buttonStyle(.borderedProminent) } }
                .padding(18).overlay(alignment:.top) { Rectangle().fill(Theme.hairline).frame(height:1) }
        }.frame(width:PanelMetrics.width).background(Theme.panelBody).tint(accent)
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
