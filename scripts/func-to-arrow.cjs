/**
 * Codemod: convert function declarations to arrow function expressions in .tsx files.
 * Matches: function Name(...) { ... } and export default function Name(...) { ... }
 */
const fs = require("fs")
const path = require("path")

function findMatchingBrace(src, openIndex) {
  let depth = 0
  const len = src.length
  for (let i = openIndex; i < len; i++) {
    const c = src[i]
    if (c === "{") depth++
    else if (c === "}") {
      depth--
      if (depth === 0) return i
    }
    // Skip strings and comments to avoid counting braces inside them
    if (c === '"' || c === "'" || c === "`") {
      const quote = c
      i++
      while (i < len && (src[i] !== quote || src[i - 1] === "\\")) i++
    } else if (c === "/" && src[i + 1] === "*") {
      i += 2
      while (i < len - 1 && (src[i] !== "*" || src[i + 1] !== "/")) i++
      i++
    } else if (c === "/" && src[i + 1] === "/") {
      while (i < len && src[i] !== "\n") i++
    }
  }
  return -1
}

function convertFile(filePath) {
  let src = fs.readFileSync(filePath, "utf8")
  const funcRegex =
    /(export\s+default\s+)?function\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\(/g
  let match
  const replacements = []
  while ((match = funcRegex.exec(src)) !== null) {
    const fullMatch = match[0]
    const isExportDefault = !!match[1]
    const name = match[2]
    const start = match.index
    const paramsStart = start + fullMatch.length
    const openParen = fullMatch.indexOf("(")
    const parenStart = start + fullMatch.indexOf("(")
    // Find ")" that closes the params (first ")" after "(")
    let depth = 0
    let paramEnd = -1
    for (let i = parenStart; i < src.length; i++) {
      const c = src[i]
      if (c === "(") depth++
      else if (c === ")") {
        depth--
        if (depth === 0) {
          paramEnd = i
          break
        }
      }
    }
    if (paramEnd === -1) continue
    const afterParams = src.slice(paramEnd + 1)
    const bodyStartMatch = afterParams.match(/^\s*\{/)
    if (!bodyStartMatch) continue
    const bodyStart =
      paramEnd + 1 + bodyStartMatch.index + bodyStartMatch[0].length
    const openBrace = paramEnd + 1 + bodyStartMatch.index
    const closeBrace = findMatchingBrace(src, openBrace)
    if (closeBrace === -1) continue

    replacements.push({
      start,
      end: closeBrace + 1,
      isExportDefault,
      name,
      parenStart,
      paramEnd,
      openBrace,
      closeBrace,
    })
  }
  // Apply replacements from end to start so indices don't shift
  for (let i = replacements.length - 1; i >= 0; i--) {
    const r = replacements[i]
    const before = src.slice(0, r.start)
    const after = src.slice(r.closeBrace + 1)
    const params = src.slice(r.parenStart, r.paramEnd + 1)
    const body = src.slice(r.openBrace, r.closeBrace) + "};"
    const newDecl = r.isExportDefault
      ? `const ${r.name} = ${params} => ${body}\nexport default ${r.name}`
      : `const ${r.name} = ${params} => ${body}`
    src = before + newDecl + after
  }
  if (replacements.length > 0) {
    fs.writeFileSync(filePath, src, "utf8")
    return replacements.length
  }
  return 0
}

function walkDir(dir, ext, files = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  for (const e of entries) {
    const full = path.join(dir, e.name)
    if (e.isDirectory() && e.name !== "node_modules" && e.name !== "dist") {
      walkDir(full, ext, files)
    } else if (e.isFile() && e.name.endsWith(ext)) {
      files.push(full)
    }
  }
  return files
}

const srcDir = path.join(__dirname, "..", "src")
const tsxFiles = walkDir(srcDir, ".tsx")
let total = 0
for (const f of tsxFiles) {
  const n = convertFile(f)
  if (n > 0) {
    console.log(f.replace(srcDir, "src"))
    total += n
  }
}
console.log(`Converted ${total} function(s) in ${tsxFiles.length} files.`)
