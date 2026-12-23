module.exports = {
  forbidden: [
    { name: 'core-is-independent', severity: 'error', from: { path: '^src/core/' }, to: { path: '^src/(client/|main\\.)' } },
    { name: 'client-uses-contract', severity: 'error', from: { path: '^src/client/' }, to: { path: '^src/(core/|main\\.)' } },
    { name: 'common-is-independent', severity: 'error', from: { path: '^src/common/' }, to: { path: '^src/(core/|client/|main\\.)' } },
  ],
  options: { doNotFollow: { path: 'node_modules' }, tsConfig: { fileName: 'tsconfig.json' }, tsPreCompilationDeps: true },
}
