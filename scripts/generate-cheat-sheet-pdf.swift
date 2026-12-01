import Foundation
import CoreGraphics
import CoreText
import AppKit

let args = CommandLine.arguments
let source = URL(fileURLWithPath: args.count > 1 ? args[1] : "src/data/cheat-sheet.json")
let output = URL(fileURLWithPath: args.count > 2 ? args[2] : "public/downloads")
let groups = try JSONSerialization.jsonObject(with: Data(contentsOf: source)) as! [[Any]]
try FileManager.default.createDirectory(at: output, withIntermediateDirectories: true)
let width: CGFloat = 842, height: CGFloat = 595
let ink = CGColor(red: 0.09, green: 0.13, blue: 0.17, alpha: 1)
let muted = CGColor(red: 0.28, green: 0.32, blue: 0.37, alpha: 1)
let accent = CGColor(red: 0.62, green: 0.22, blue: 0.10, alpha: 1)
let line = CGColor(red: 0.82, green: 0.85, blue: 0.88, alpha: 1)
let header = CGColor(red: 0.91, green: 0.93, blue: 0.95, alpha: 1)
let cols: [CGFloat] = [115, 205, 215, 235]

func text(_ ctx: CGContext, _ value: String, _ x: CGFloat, _ top: CGFloat, _ w: CGFloat, _ size: CGFloat, _ font: String, _ color: CGColor) -> CGFloat {
  let f = CTFontCreateWithName(font as CFString, size, nil)
  let a = NSAttributedString(string: value, attributes: [
    NSAttributedString.Key(kCTFontAttributeName as String): f,
    NSAttributedString.Key(kCTForegroundColorAttributeName as String): color
  ])
  let setter = CTFramesetterCreateWithAttributedString(a)
  let measured = CTFramesetterSuggestFrameSizeWithConstraints(setter, CFRange(location: 0, length: 0), nil, CGSize(width: w, height: 1000), nil)
  let h = ceil(measured.height) + 3
  let box = CGPath(rect: CGRect(x: x, y: height - top - h, width: w, height: h), transform: nil)
  CTFrameDraw(CTFramesetterCreateFrame(setter, CFRange(location: 0, length: 0), box, nil), ctx)
  return h
}
func rule(_ ctx: CGContext, _ y: CGFloat) {
  ctx.setStrokeColor(line); ctx.setLineWidth(0.5)
  ctx.move(to: CGPoint(x: 36, y: height-y)); ctx.addLine(to: CGPoint(x: 806, y: height-y)); ctx.strokePath()
}
for ko in [false, true] {
  let lang = ko ? "ko" : "en"
  let sans = ko ? "AppleSDGothicNeo-Regular" : "Helvetica"
  let bold = ko ? "AppleSDGothicNeo-Bold" : "Helvetica-Bold"
  var media = CGRect(x: 0, y: 0, width: width, height: height)
  let ctx = CGContext(output.appendingPathComponent("rust-cheat-sheet-\(lang).pdf") as CFURL, mediaBox: &media, nil)!
  for page in 0..<3 {
    ctx.beginPDFPage(nil)
    _ = text(ctx, ko ? "Rust 치트시트" : "Rust Cheat Sheet", 36, 29, 770, 25, bold, ink)
    _ = text(ctx, ko ? "TypeScript 개발자를 위한 빠른 문법 비교 · 코드는 문맥을 가정한 조각입니다." : "A quick syntax reference for TypeScript developers. Snippets assume surrounding context.", 36, 59, 770, 11, sans, muted)
    rule(ctx, 78)
    var y: CGFloat = 87
    for group in groups[(page*2)..<(page*2+2)] {
      let title = group[ko ? 2 : 1] as! String
      _ = text(ctx, title, 36, y, 770, 14, bold, accent)
      y += 23
      ctx.setFillColor(header); ctx.fill(CGRect(x: 36, y: height-y-19, width: 770, height: 19))
      var x: CGFloat = 36
      for (i, label) in [ko ? "개념" : "Concept", "TypeScript", "Rust", ko ? "차이점" : "Key difference"].enumerated() {
        _ = text(ctx, label, x+5, y+3, cols[i]-10, 10, bold, ink); x += cols[i]
      }
      y += 19
      for row in group[4] as! [[String]] {
        let vals = [row[ko ? 1 : 0], row[2], row[3], row[ko ? 5 : 4]]
        var x: CGFloat = 36
        var h: CGFloat = 0
        for (i, value) in vals.enumerated() {
          h = max(h, text(ctx, value, x+5, y+4, cols[i]-10, i == 1 || i == 2 ? 9 : 10, i == 1 || i == 2 ? "Menlo-Regular" : sans, ink))
          x += cols[i]
        }
        y += h+7
        rule(ctx, y)
      }
      y += 10
    }
    precondition(y < 550, "Page overflow: \(lang) \(page+1), \(y)")
    _ = text(ctx, "rust-with-typescript.qtaghdi.workers.dev/\(ko ? "ko/" : "")cheat-sheet/     ·     \(page+1) / 3", 36, 563, 770, 9, sans, muted)
    ctx.endPDFPage()
  }
  ctx.closePDF()
}
