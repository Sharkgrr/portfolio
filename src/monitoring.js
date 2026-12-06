const PRODUCTION_HOST = 'sharkgrr.github.io'
const PRODUCTION_PATH = '/portfolio/'

export function getRumSettings(env, location) {
  if (
    !env.PROD ||
    env.VITE_RUM_ENABLED === 'false' ||
    location.hostname !== PRODUCTION_HOST ||
    !location.pathname.startsWith(PRODUCTION_PATH) ||
    !env.VITE_RUM_APP_MONITOR_ID ||
    !env.VITE_RUM_IDENTITY_POOL_ID
  )
    return null

  return {
    applicationId: env.VITE_RUM_APP_MONITOR_ID,
    applicationVersion: env.VITE_RUM_APP_VERSION || '0.1.0',
    region: env.VITE_RUM_REGION || 'us-east-1',
    config: {
      identityPoolId: env.VITE_RUM_IDENTITY_POOL_ID,
      sessionSampleRate: 1,
      allowCookies: false,
      enableXRay: false,
      disableAutoPageView: true,
      telemetries: ['errors', ['http', { recordAllRequests: true, addXRayTraceIdHeader: false }]],
    },
  }
}

// Initialize once, outside React. Loading or sending telemetry must never block the site.
export function createMonitoring(
  env,
  location,
  {
    loadClient = () => import('aws-rum-web'),
    warn = () => console.warn('CloudWatch RUM is unavailable; the portfolio remains available.'),
  } = {},
) {
  const settings = getRumSettings(env, location)
  let client
  let lastPageId
  const ready = settings
    ? Promise.resolve()
        .then(loadClient)
        .then(({ AwsRum }) => {
          client = new AwsRum(
            settings.applicationId,
            settings.applicationVersion,
            settings.region,
            settings.config,
          )
        })
        .catch(warn)
    : Promise.resolve()

  function send(method, value) {
    return ready
      .then(() => {
        return client?.[method](value)
      })
      .catch(warn)
  }

  return {
    recordPageView(route) {
      // Callers pass the normalized application route, never the raw URL or query string.
      if (typeof route !== 'string' || !/^[a-z-]+$/.test(route)) return Promise.resolve()
      const pageId = `${PRODUCTION_PATH}#${route}`
      if (pageId === lastPageId) return Promise.resolve()
      lastPageId = pageId
      return send('recordPageView', pageId)
    },
    recordError(error) {
      return send('recordError', error)
    },
  }
}
