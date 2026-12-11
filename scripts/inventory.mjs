import ts from 'typescript';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let root = require.resolve('konva');
import { dirname } from 'node:path';
while (true) {
  root = dirname(root);
  try { if (JSON.parse(readFileSync(join(root, 'package.json'),'utf8')).name === 'konva') break; } catch {}
  if (dirname(root) === root) throw new Error('Konva package root not found');
}
const pkg = JSON.parse(readFileSync(join(root,'package.json'),'utf8'));
if (pkg.version !== '10.13.0') throw new Error('Unexpected reference version: ' + pkg.version);
function walk(dir) {
  return readdirSync(dir,{withFileTypes:true}).flatMap(e => e.isDirectory() ? walk(join(dir,e.name)) : e.name.endsWith('.d.ts') ? [join(dir,e.name)] : []);
}
const paths = walk(join(root,'lib')).sort();
if (!paths.length) throw new Error('No declaration files');
const hash = createHash('sha256');
const candidates = [];
for (const path of paths) {
  const file = relative(root,path).replaceAll('\\','/');
  const source = readFileSync(path,'utf8');
  hash.update(file + '\0' + source + '\0');
  const ast = ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true);
  function visit(node, scope=[]) {
    const relevant = ts.isClassDeclaration(node) || ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node) || ts.isFunctionDeclaration(node) || ts.isVariableDeclaration(node) || ts.isMethodDeclaration(node) || ts.isMethodSignature(node) || ts.isPropertyDeclaration(node) || ts.isPropertySignature(node) || ts.isConstructorDeclaration(node) || ts.isGetAccessorDeclaration(node) || ts.isSetAccessorDeclaration(node) || ts.isModuleDeclaration(node) || ts.isEnumDeclaration(node) || ts.isExportDeclaration(node) || ts.isExportAssignment(node);
    let next = scope;
    if (relevant) {
      const name = node.name?.getText(ast) ?? (ts.isConstructorDeclaration(node) ? 'constructor' : ts.isExportDeclaration(node) || ts.isExportAssignment(node) ? node.getText(ast) : '<anonymous>');
      const modifiers = ts.canHaveModifiers(node) ? ts.getModifiers(node) ?? [] : [];
      const nonpublic = modifiers.some(m => m.kind===ts.SyntaxKind.PrivateKeyword || m.kind===ts.SyntaxKind.ProtectedKeyword);
      const line = ast.getLineAndCharacterOfPosition(node.getStart(ast)).line+1;
      next = [...scope,name];
      candidates.push({id:file+':'+line+':'+next.join('.'),file,line,name:next.join('.'),kind:ts.SyntaxKind[node.kind],visibilityHint:nonpublic?'nonpublic':'review',status:'needs-triage',owner:'AURA-15'});
    }
    ts.forEachChild(node,child=>visit(child,next));
  }
  visit(ast);
}
mkdirSync('audit',{recursive:true});
writeFileSync('audit/konva-candidates.json',JSON.stringify({reference:pkg.version,declarationDigest:hash.digest('hex'),fileCount:paths.length,status:'candidate-only',candidates},null,2)+'\n');
console.log('Generated '+candidates.length+' declaration candidates for manual reconciliation.');
