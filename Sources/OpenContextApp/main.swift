import AppKit
import SwiftUI
import Carbon
import Foundation

/// Borderless rounded panel that hangs just below the menu bar, under the status item.
final class MenuBarPanel: NSPanel {
    static let cornerRadius: CGFloat = 16
    static let topGap: CGFloat = 4
    static let screenMargin: CGFloat = 8
    /// The top edge stays pinned here while SwiftUI resizes the panel to fit its content.
    var anchorTop: CGFloat?
    var onDismiss: (() -> Void)?
    init() {
        super.init(contentRect:NSRect(x:0,y:0,width:380,height:500),styleMask:[.borderless,.nonactivatingPanel,.fullSizeContentView],backing:.buffered,defer:false)
        isOpaque=false; backgroundColor = .clear; hasShadow=true
        level = .popUpMenu; hidesOnDeactivate=false; isMovable=false; animationBehavior = .utilityWindow; isReleasedWhenClosed=false
        collectionBehavior=[.canJoinAllSpaces,.fullScreenAuxiliary]
        if let frameView=contentView?.superview {
            frameView.wantsLayer=true; frameView.layer?.cornerRadius=Self.cornerRadius
            frameView.layer?.cornerCurve = .continuous; frameView.layer?.masksToBounds=true
        }
    }
    override var canBecomeKey: Bool { true }
    override var canBecomeMain: Bool { false }
    override func setFrame(_ frameRect: NSRect, display flag: Bool) {
        var frame=frameRect
        if let anchorTop { frame.origin.y=anchorTop-frame.height }
        super.setFrame(frame,display:flag); invalidateShadow()
    }
    override func cancelOperation(_ sender: Any?) { onDismiss?() }
    /// Resizes to the content's height, keeping the top edge under the menu bar.
    func fit(height: CGFloat) {
        guard height > 1, abs(height-frame.height) > 0.5 else { return }
        setFrame(NSRect(x:frame.minX,y:frame.maxY-height,width:frame.width,height:height),display:true)
    }
    /// Places the panel's top-left under the status item, kept on screen.
    func place(below buttonRect: NSRect, on screen: NSScreen?) {
        let width=frame.width
        var x=buttonRect.minX
        if let visible=screen?.visibleFrame { x=min(max(x,visible.minX+Self.screenMargin),visible.maxX-width-Self.screenMargin) }
        // Never above the bottom of the menu bar, even if the status item is hidden behind the notch.
        let menuBarBottom=screen?.visibleFrame.maxY ?? buttonRect.minY
        anchorTop=min(buttonRect.minY,menuBarBottom)-Self.topGap
        setFrame(NSRect(x:x,y:0,width:width,height:frame.height),display:false)
    }
}

@MainActor final class AppDelegate: NSObject, NSApplicationDelegate {
    let model = AppModel()
    private var item: NSStatusItem!
    private let panel = MenuBarPanel()
    private var clickMonitors: [Any] = []
    private var settings: NSWindow?
    private var hotkey: EventHotKeyRef?
    func applicationDidFinishLaunching(_ notification: Notification) {
        NSApp.setActivationPolicy(.accessory)
        // Optional override for screenshots: launch with -OpenContextAppearance light|dark.
        switch UserDefaults.standard.string(forKey:"OpenContextAppearance") {
        case "light": NSApp.appearance=NSAppearance(named:.aqua)
        case "dark": NSApp.appearance=NSAppearance(named:.darkAqua)
        default: break
        }
        item = NSStatusBar.system.statusItem(withLength:NSStatusItem.variableLength)
        let mark = Logo.image(height:9); mark.accessibilityDescription = "OpenContext — local project memory"
        item.button?.image = mark
        item.button?.target=self; item.button?.action=#selector(togglePanel)
        let host=NSHostingView(rootView:PanelView(model:model,openSettings:{ [weak self] in self?.showSettings() },onHeightChange:{ [weak self] height in self?.panel.fit(height:height) }))
        // The panel follows the height SwiftUI reports; the hosting view must not resize the window itself.
        host.sizingOptions=[]
        host.autoresizingMask=[.width,.height]
        panel.contentView=host
        panel.onDismiss={ [weak self] in self?.hidePanel() }
        var event = EventTypeSpec(eventClass: OSType(kEventClassKeyboard),eventKind:UInt32(kEventHotKeyPressed))
        InstallEventHandler(GetApplicationEventTarget(), { _,_,pointer in
            guard let pointer else { return noErr }
            let app = Unmanaged<AppDelegate>.fromOpaque(pointer).takeUnretainedValue()
            MainActor.assumeIsolated { app.togglePanel() }; return noErr
        },1,&event,Unmanaged.passUnretained(self).toOpaque(),nil)
        RegisterEventHotKey(UInt32(kVK_Space),UInt32(controlKey | optionKey),EventHotKeyID(signature:0x4f435458,id:1),GetApplicationEventTarget(),0,&hotkey)
        if let index = CommandLine.arguments.firstIndex(of:"--snapshot"), index+1 < CommandLine.arguments.count {
            renderSnapshot(path:CommandLine.arguments[index+1]); return
        }
        model.start()
        DispatchQueue.main.asyncAfter(deadline:.now()+0.7) { self.togglePanel() }
        let menu = NSMenu(); let appMenu = NSMenuItem(); menu.addItem(appMenu); appMenu.submenu = NSMenu()
        appMenu.submenu?.addItem(withTitle:"Settings…",action:#selector(showSettings),keyEquivalent:",").target=self
        appMenu.submenu?.addItem(withTitle:"Quit OpenContext",action:#selector(NSApplication.terminate(_:)),keyEquivalent:"q")
        NSApp.mainMenu=menu
    }
    private func renderSnapshot(path: String) {
        model.previewMode=true; model.online=true
        model.projects=[Record(values:["id":"fixture-project","name":"Aero","authorized_root":"/fixture/aero"])]
        model.selectedProject="fixture-project"; model.approvedCount=3; model.pendingCount=1
        model.memories=[
            Record(values:["id":"fixture-1","project_id":"fixture-project","content":"Use semantic design tokens for color and spacing.","type":"convention","status":"approved","source":"Claude Code","updated_at":"2026-12-19T12:00:00Z"]),
            Record(values:["id":"fixture-2","project_id":"fixture-project","content":"Keep business logic separate from SwiftUI views.","type":"architecture","status":"approved","source":"Codex","updated_at":"2026-12-19T11:00:00Z"]),
            Record(values:["id":"fixture-3","project_id":"fixture-project","content":"Prefer reusable components with small, explicit interfaces.","type":"decision","status":"approved","source":"Claude Code","updated_at":"2026-12-18T10:00:00Z"])
        ]
        if CommandLine.arguments.contains("--memories") { model.page="All Memories" }
        if CommandLine.arguments.contains("--empty") { model.projects=[]; model.memories=[] }
        let host=NSHostingView(rootView:PanelView(model:model,openSettings:{}))
        let window=NSWindow(contentRect:NSRect(x:0,y:0,width:380,height:640),styleMask:[.borderless],backing:.buffered,defer:false)
        if CommandLine.arguments.contains("--light") { window.appearance=NSAppearance(named:.aqua) }
        window.contentView=host; window.orderFront(nil)
        DispatchQueue.main.asyncAfter(deadline:.now()+0.5) {
            host.layoutSubtreeIfNeeded(); window.setContentSize(host.fittingSize); host.layoutSubtreeIfNeeded()
            guard let image=host.bitmapImageRepForCachingDisplay(in:host.bounds) else { NSApp.terminate(nil); return }
            host.cacheDisplay(in:host.bounds,to:image)
            do { try image.representation(using:.png,properties:[:])?.write(to:URL(fileURLWithPath:path)) } catch { FileHandle.standardError.write(Data(error.localizedDescription.utf8)) }
            NSApp.terminate(nil)
        }
    }
    @objc func togglePanel() { panel.isVisible ? hidePanel() : showPanel() }
    private func showPanel() {
        guard let button=item.button, let buttonWindow=button.window else { return }
        model.refresh(silent:true)
        let buttonRect=buttonWindow.convertToScreen(button.convert(button.bounds,to:nil))
        panel.place(below:buttonRect,on:buttonWindow.screen)
        NSApp.activate(ignoringOtherApps:true)
        panel.makeKeyAndOrderFront(nil); panel.level = .popUpMenu
        button.highlight(true)
        startClickMonitors()
    }
    private func hidePanel() {
        // Sheets (memory editor, client setup) keep the panel open until they are dismissed.
        guard panel.isVisible, panel.attachedSheet == nil else { return }
        panel.orderOut(nil); item.button?.highlight(false); stopClickMonitors()
    }
    /// Close on any click outside the panel, like a menu. Clicks on the status item toggle instead.
    private func startClickMonitors() {
        stopClickMonitors()
        let mask: NSEvent.EventTypeMask=[.leftMouseDown,.rightMouseDown,.otherMouseDown]
        if let global=NSEvent.addGlobalMonitorForEvents(matching:mask,handler:{ [weak self] _ in MainActor.assumeIsolated { self?.hidePanel() } }) { clickMonitors.append(global) }
        if let local=NSEvent.addLocalMonitorForEvents(matching:mask,handler:{ [weak self] event in
            MainActor.assumeIsolated {
                guard let self else { return }
                let window=event.window
                if window !== self.panel, window?.sheetParent !== self.panel, window !== self.item.button?.window { self.hidePanel() }
            }
            return event
        }) { clickMonitors.append(local) }
    }
    private func stopClickMonitors() { clickMonitors.forEach(NSEvent.removeMonitor); clickMonitors.removeAll() }
    @objc func showSettings() {
        hidePanel()
        if settings == nil {
            let window = NSWindow(contentRect:NSRect(x:0,y:0,width:590,height:510),styleMask:[.titled,.closable,.miniaturizable],backing:.buffered,defer:false)
            window.title="OpenContext Settings"; window.contentView=NSHostingView(rootView:SettingsView(model:model)); window.isReleasedWhenClosed=false; window.center(); settings=window
        }
        NSApp.activate(ignoringOtherApps:true); settings?.makeKeyAndOrderFront(nil)
    }
    func applicationWillTerminate(_ notification: Notification) { if let hotkey { UnregisterEventHotKey(hotkey) }; model.stop() }
}
MainActor.assumeIsolated {
    let app = NSApplication.shared
    let delegate = AppDelegate()
    app.delegate = delegate
    app.run()
}
