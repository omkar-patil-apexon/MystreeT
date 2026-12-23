#!/usr/bin/env python3
"""Exercise a running API with PostgreSQL, including 10 concurrent stock updates.
Creates disposable test accounts/orders and soft-deletes its test product.
"""
import concurrent.futures
import http.cookiejar
import json
import os
import time
import urllib.error
import urllib.request
import uuid

BASE = os.getenv('API_URL', 'http://localhost:8080')

class Client:
    def __init__(self):
        self.jar = http.cookiejar.CookieJar()
        self.opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(self.jar))
        self.token = self.call('GET', '/api/auth/csrf')[1]['token']

    def call(self, method, path, data=None, csrf=True):
        headers = {'Content-Type': 'application/json'}
        if csrf and hasattr(self, 'token'):
            headers['X-XSRF-TOKEN'] = self.token
        request = urllib.request.Request(BASE + path, data=None if data is None else json.dumps(data).encode(), headers=headers, method=method)
        started = time.perf_counter()
        try:
            response = self.opener.open(request, timeout=15)
        except urllib.error.HTTPError as error:
            response = error
        with response:
            body = response.read()
            return response.status, json.loads(body) if body else None, time.perf_counter() - started

    def login(self, email, password):
        assert self.call('POST', '/api/auth/login', {'email': email, 'password': password})[0] == 200

    def register(self):
        email = 'smoke-' + str(uuid.uuid4()) + '@example.com'
        credentials = {'email': email, 'password': 'SmokeTest123!'}
        code, user, _ = self.call('POST', '/api/auth/register', credentials)
        assert code == 201 and user['isAdmin'] is False
        self.login(email, credentials['password'])

admin = Client()
admin.login(os.getenv('ADMIN_EMAIL', 'admin@mystreet.com'), os.getenv('ADMIN_PASSWORD', 'AdminLocal123!'))
customer = Client()
customer.register()
product = {'name': 'Concurrency smoke test', 'brand': 'MyStreeT', 'description': 'Disposable verification product', 'price': 25.50, 'sizes': ['9'], 'stockQty': 1, 'imageUrl': '/images/air.svg'}
code, created, _ = admin.call('POST', '/api/products', product)
assert code == 201, created
product_id = created['id']
try:
    assert customer.call('DELETE', '/api/products/' + product_id)[0] == 403
    assert customer.call('POST', '/api/orders', {}, csrf=False)[0] == 403
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as pool:
        reads = list(pool.map(lambda _: customer.call('GET', '/api/products'), range(10)))
    assert all(result[0] == 200 for result in reads)
    body = {'items': [{'productId': product_id, 'size': '9', 'quantity': 1}], 'shippingAddress': 'Alex Street, 10 Main Street, Boston MA 02110, USA', 'paymentMode': 'MOCK_UPI'}
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as pool:
        orders = list(pool.map(lambda _: customer.call('POST', '/api/orders', body), range(10)))
    assert sum(result[0] == 201 for result in orders) == 1, orders
    assert sum(result[0] == 409 for result in orders) == 9, orders
    order = next(result[1] for result in orders if result[0] == 201)
    assert order['status'] == 'PLACED' and order['total'] == 25.50
    assert customer.call('GET', '/api/products/' + product_id)[1]['stockQty'] == 0
    outsider = Client()
    outsider.register()
    assert outsider.call('GET', '/api/orders/' + order['id'])[0] == 404
    assert customer.call('POST', '/api/auth/logout', {})[0] == 204
    assert customer.call('GET', '/api/orders/mine')[0] == 401
    print('PASS: PostgreSQL CRUD, auth, CSRF, ownership, authoritative totals, logout, and stock locking.')
    print('10 concurrent reads: max %.3fs; 10 concurrent checkouts: max %.3fs (1 placed, 9 rejected).' % (max(r[2] for r in reads), max(r[2] for r in orders)))
    assert max(r[2] for r in reads + orders) < 1.0, 'The PDF localhost response-time target was exceeded.'
finally:
    assert admin.call('DELETE', '/api/products/' + product_id)[0] == 204
