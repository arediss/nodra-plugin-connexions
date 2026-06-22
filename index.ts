import type { Host } from './nodra-plugin-sdk';
import { createConnectionsSheet } from './ConnectionsSheet';

export function register(host: Host): void {
  host.panels.register({
    id: 'connexions',
    side: 'right',
    component: createConnectionsSheet(host),
    title: 'Connexions',
    icon: 'mdi:vector-link',
  });
}
