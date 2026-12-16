import antfu from '@antfu/eslint-config'

export default antfu({
  vue: true,
  typescript: true,
}).overrideRules({
  // Wants `trustPolicy: no-downgrade`, which makes `pnpm install` refuse
  // versions this lockfile needs (resend, semver and undici).
  'pnpm/yaml-enforce-settings': 'off',
})
