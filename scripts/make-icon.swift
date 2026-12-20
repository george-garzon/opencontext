import AppKit
let target = CommandLine.arguments[1]
let image = NSImage(size:NSSize(width:1024,height:1024))
image.lockFocus()
let background=NSBezierPath(roundedRect:NSRect(x:40,y:40,width:944,height:944),xRadius:218,yRadius:218)
NSColor(calibratedRed:0.16,green:0.34,blue:0.30,alpha:1).setFill(); background.fill()
for (offset,alpha) in [(0.0,0.35),(106.0,0.65),(212.0,1.0)] {
    let y=260.0+offset
    let layer=NSBezierPath(); layer.move(to:NSPoint(x:240,y:y+100)); layer.line(to:NSPoint(x:512,y:y+240)); layer.line(to:NSPoint(x:784,y:y+100)); layer.line(to:NSPoint(x:512,y:y-40)); layer.close()
    NSColor(calibratedRed:0.83,green:0.94,blue:0.88,alpha:alpha).setFill(); layer.fill()
}
image.unlockFocus()
try NSBitmapImageRep(data:image.tiffRepresentation!)!.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:target))
