import AppKit
// App icon: the OpenContext mask (assets/logo.svg) in white on a graphite squircle.
let target = CommandLine.arguments[1]
let root = URL(fileURLWithPath: CommandLine.arguments[0]).deletingLastPathComponent().deletingLastPathComponent()
let svg = try Data(contentsOf: root.appendingPathComponent("assets/logo.svg"))
guard let mask = NSImage(data: svg) else { fatalError("Cannot read assets/logo.svg") }
let image = NSImage(size: NSSize(width: 1024, height: 1024))
image.lockFocus()
let tile = NSRect(x: 100, y: 100, width: 824, height: 824)
let background = NSBezierPath(roundedRect: tile, xRadius: 185, yRadius: 185)
NSGradient(starting: NSColor(calibratedWhite: 0.20, alpha: 1), ending: NSColor(calibratedWhite: 0.10, alpha: 1))!.draw(in: background, angle: -90)
let width: CGFloat = 640, height = width * 39.3 / 100
let markRect = NSRect(x: 512 - width / 2, y: 512 - height / 2, width: width, height: height)
// Tint the black SVG white: draw it, then fill white over its pixels only.
let tinted = NSImage(size: markRect.size)
tinted.lockFocus()
mask.draw(in: NSRect(origin: .zero, size: markRect.size))
NSColor.white.set()
NSRect(origin: .zero, size: markRect.size).fill(using: .sourceAtop)
tinted.unlockFocus()
tinted.draw(in: markRect)
image.unlockFocus()
try NSBitmapImageRep(data: image.tiffRepresentation!)!.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: target))
