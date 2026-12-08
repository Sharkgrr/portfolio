import test from 'node:test'
import assert from 'node:assert/strict'
import { createMonitoring, getRumSettings } from '../src/monitoring.js'

const env = {
  PROD: true,
  VITE_RUM_APP_MONITOR_ID: '11111111-1111-4111-8111-111111111111',
  VITE_RUM_IDENTITY_POOL_ID: 'us-east-1:22222222-2222-4222-8222-222222222222',
}
const location = { hostname: 'sharkgrr.github.io', pathname: '/portfolio/' }

test('development, previews, other GitHub Pages sites, missing IDs and the kill switch never load RUM', async () => {
  for (const [environment, address] of [
    [{ ...env, PROD: false }, location],
    [env, { ...location, hostname: 'localhost' }],
    [env, { ...location, pathname: '/another-project/' }],
    [{ ...env, VITE_RUM_APP_MONITOR_ID: '' }, location],
    [{ ...env, VITE_RUM_IDENTITY_POOL_ID: '' }, location],
    [{ ...env, VITE_RUM_ENABLED: 'false' }, location],
  ]) {
    let loads = 0
    const monitoring = createMonitoring(environment, address, {
      loadClient: () => {
        loads++
      },
    })
    await monitoring.recordPageView('overview')
    await monitoring.recordError(new Error('Ignored outside production'))
    assert.equal(loads, 0)
    assert.equal(getRumSettings(environment, address), null)
  }
})

test('production collects all sampled sessions and successful HTTP requests without cookies, replay or tracing', () => {
  const settings = getRumSettings({ ...env, VITE_RUM_APP_VERSION: 'commit-sha' }, location)
  assert.equal(settings.region, 'us-east-1')
  assert.equal(settings.applicationVersion, 'commit-sha')
  assert.equal(settings.config.sessionSampleRate, 1)
  assert.equal(settings.config.allowCookies, false)
  assert.equal(settings.config.enableXRay, false)
  assert.equal(settings.config.disableAutoPageView, true)
  assert.deepEqual(settings.config.telemetries, [
    'errors',
    ['http', { recordAllRequests: true, addXRayTraceIdHeader: false }],
  ])
  // Omitting guestRoleArn selects Cognito's enhanced flow; classic flow is disabled in Terraform.
  assert.equal(settings.config.identityPoolId, env.VITE_RUM_IDENTITY_POOL_ID)
  assert.equal(settings.config.guestRoleArn, undefined)
})

test('navigation during SDK startup is queued, duplicate renders are ignored, and revisits still count', async () => {
  let resolveClient
  let loads = 0
  let constructorArgs
  const pageViews = []
  class AwsRum {
    constructor(...args) {
      constructorArgs = args
    }
    recordPageView(id) {
      pageViews.push(id)
    }
  }
  const monitoring = createMonitoring(env, location, {
    loadClient: () => {
      loads++
      return new Promise((resolve) => {
        resolveClient = resolve
      })
    },
  })
  const firstView = monitoring.recordPageView('overview')
  const duplicateView = monitoring.recordPageView('overview')
  const secondView = monitoring.recordPageView('work')
  await Promise.resolve()
  resolveClient({ AwsRum })
  await Promise.all([firstView, duplicateView, secondView])
  await monitoring.recordPageView('overview')
  await monitoring.recordPageView('work?email=private@example.com')
  assert.equal(loads, 1)
  assert.deepEqual(constructorArgs.slice(0, 3), [env.VITE_RUM_APP_MONITOR_ID, '0.1.0', 'us-east-1'])
  assert.deepEqual(pageViews, ['/portfolio/#overview', '/portfolio/#work', '/portfolio/#overview'])
})

test('React-caught errors can be forwarded to RUM', async () => {
  const errors = []
  const monitoring = createMonitoring(env, location, {
    loadClient: async () => ({
      AwsRum: class {
        recordError(error) {
          errors.push(error)
        }
      },
    }),
  })
  const error = new Error('Render failed')
  await monitoring.recordError(error)
  assert.deepEqual(errors, [error])
})

test('SDK load, initialization and recording failures do not reject application work', async () => {
  for (const loadClient of [
    async () => {
      throw new Error('Download failed')
    },
    async () => ({
      AwsRum: class {
        constructor() {
          throw new Error('Initialization failed')
        }
      },
    }),
    async () => ({
      AwsRum: class {
        async recordPageView() {
          throw new Error('Async recording failed')
        }
      },
    }),
    async () => ({
      AwsRum: class {
        recordPageView() {
          throw new Error('Recording failed')
        }
      },
    }),
  ]) {
    const warnings = []
    const monitoring = createMonitoring(env, location, {
      loadClient,
      warn: () => warnings.push('unavailable'),
    })
    await assert.doesNotReject(monitoring.recordPageView('overview'))
    assert.equal(warnings.length, 1)
  }
})
