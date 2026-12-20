import AppKit
import SwiftUI
import Carbon
import Foundation

@MainActor final class AppDelegate: NSObject, NSApplicationDelegate {
    let model = AppModel()
    private var item: NSStatusItem!
    private var popover = NSPopover()
    private var settings: NSWindow?
    private var hotkey: EventHotKeyRef?
    func applicationDidFinishLaunching(_ notification: Notification) {
        NSApp.setActivationPolicy(.accessory)
        item = NSStatusBar.system.statusItem(withLength:NSStatusItem.squareLength)
        item.button?.image = NSImage(systemSymbolName:"square.stack.3d.up",accessibilityDescription:"OpenContext — local project memory")
        item.button?.target=self; item.button?.action=#selector(togglePanel)
        popover.behavior = .transient
        popover.contentViewController = NSHostingController(rootView:PanelView(model:model,openSettings:{ [weak self] in self?.showSettings() }))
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
        let host=NSHostingView(rootView:PanelView(model:model,openSettings:{}))
        let window=NSWindow(contentRect:NSRect(x:0,y:0,width:410,height:670),styleMask:[.borderless],backing:.buffered,defer:false)
        window.contentView=host; window.orderFront(nil)
        DispatchQueue.main.asyncAfter(deadline:.now()+0.5) {
            host.layoutSubtreeIfNeeded()
            guard let image=host.bitmapImageRepForCachingDisplay(in:host.bounds) else { NSApp.terminate(nil); return }
            host.cacheDisplay(in:host.bounds,to:image)
            do { try image.representation(using:.png,properties:[:])?.write(to:URL(fileURLWithPath:path)) } catch { FileHandle.standardError.write(Data(error.localizedDescription.utf8)) }
            NSApp.terminate(nil)
        }
    }
    @objc func togglePanel() {
        if popover.isShown { popover.performClose(nil) }
        else if let button = item.button { model.refresh(silent:true); popover.show(relativeTo:button.bounds,of:button,preferredEdge:.minY); NSApp.activate(ignoringOtherApps:true); popover.contentViewController?.view.window?.makeKey() }
    }
    @objc func showSettings() {
        popover.performClose(nil)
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
