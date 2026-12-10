import { io } from 'socket.io-client';
const routeId = process.argv[2];
const s = io('http://localhost:4000', { transports: ['websocket'] });
s.on('connect', () => s.emit('subscribe', { routeId }, (r) => console.log('subscribed', r)));
s.on('bus:position', (p) => console.log('position', p.position, p.freshness));
s.on('bus:trip-ended', (e) => console.log('trip ended', e));