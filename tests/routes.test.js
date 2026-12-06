import test from 'node:test'
import assert from 'node:assert/strict'
import { getRouteTitle, navigationSections, resolveRoute } from '../src/routes.js'

test('navigation sections and secondary pages resolve to their own routes', () => {
  for (const route of [
    ...navigationSections.map((section) => section.id),
    'role-fit',
    'challenge',
    'skills',
  ]) {
    assert.equal(resolveRoute(`#${route}`), route)
    assert.equal(typeof getRouteTitle(route), 'string')
  }
})

test('legacy links keep working and unknown hashes never become application routes', () => {
  assert.equal(resolveRoute('#experience'), 'work')
  assert.equal(resolveRoute('#more'), 'about')
  for (const hash of ['', '#content', '#unknown', '#constructor', '#toString', '#__proto__'])
    assert.equal(resolveRoute(hash), 'overview')
  assert.equal(getRouteTitle('role-fit'), 'Ask the guide')
  assert.equal(getRouteTitle('skills'), 'Toolkit')
})
