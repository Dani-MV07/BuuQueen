import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import nearbyPlacesRepository from '../src/repositories/nearby-places.repository.js';

const originalApiKey = process.env.HERE_API_KEY;
const originalFetch = globalThis.fetch;

afterEach(() => {
  if (originalApiKey === undefined) {
    delete process.env.HERE_API_KEY;
  } else {
    process.env.HERE_API_KEY = originalApiKey;
  }
  globalThis.fetch = originalFetch;
});

test('does not request HERE when the accommodation has no coordinates', async () => {
  process.env.HERE_API_KEY = 'test-key';
  globalThis.fetch = async () => {
    throw new Error('fetch should not be called');
  };

  const result = await nearbyPlacesRepository.getNearbyPlaces(null);

  assert.equal(result.available, false);
  assert.match(result.reason, /coordenadas/);
});

test('reports missing HERE credentials without making a request', async () => {
  delete process.env.HERE_API_KEY;
  globalThis.fetch = async () => {
    throw new Error('fetch should not be called');
  };

  const result = await nearbyPlacesRepository.getNearbyPlaces([40.4168, -3.7038]);

  assert.equal(result.available, false);
  assert.match(result.reason, /configurada/);
});

test('returns nearby HERE places and limits the query to five kilometres', async () => {
  process.env.HERE_API_KEY = 'test-key';
  globalThis.fetch = async (input) => {
    const url = new URL(input);
    assert.equal(url.origin, 'https://browse.search.hereapi.com');
    assert.equal(url.pathname, '/v1/browse');
    assert.equal(url.searchParams.get('at'), '40.4168,-3.7038');
    assert.equal(url.searchParams.get('in'), 'circle:40.4168,-3.7038;r=5000');
    assert.equal(url.searchParams.get('limit'), '12');
    assert.equal(url.searchParams.get('lang'), 'es-ES');
    assert.equal(url.searchParams.get('apiKey'), 'test-key');

    return new Response(JSON.stringify({
      items: [
        {
          id: 'here:place:1',
          title: 'Parque Central',
          distance: 199.7,
          categories: [{ name: 'Parque', primary: true }],
          address: { label: 'Calle Mayor, Madrid' }
        },
        {
          id: 'here:place:1',
          title: 'Parque Central duplicado',
          distance: 199
        },
        { id: 'here:place:2', title: '  ' }
      ]
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  };

  const result = await nearbyPlacesRepository.getNearbyPlaces([40.4168, -3.7038]);

  assert.deepEqual(result, {
    available: true,
    source: 'HERE Places',
    radiusMeters: 5000,
    items: [{
      name: 'Parque Central',
      category: 'Parque',
      address: 'Calle Mayor, Madrid',
      distanceMeters: 200
    }]
  });
});
