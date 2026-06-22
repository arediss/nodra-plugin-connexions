import { useEffect, useReducer } from 'react';
import { Icon } from '@iconify/react';
import type { Host } from './nodra-plugin-sdk';
import type { AppNode, EdgeKind } from './nodra-plugin-sdk';
import './ConnectionsSheet.css';

const KIND_LABEL: Record<EdgeKind, string> = {
  sync: 'sync',
  async: 'async',
  event: 'event',
  error: 'error',
  data: 'data',
};

/** A short, human display name for any node type. */
function nodeLabel(n: AppNode | undefined): string {
  if (!n) return '—';
  const fallback = n.id;
  const d = n.data as { label?: string; text?: string; name?: string };
  const raw = d.label ?? d.text ?? d.name ?? fallback;
  return String(raw).split('\n')[0].trim().slice(0, 48) || fallback;
}

/** Build the panel component, capturing the host SDK in a closure (PanelDef.component gets no props). */
export function createConnectionsSheet(host: Host) {
  return function ConnectionsSheet() {
    const [, force] = useReducer((x: number) => x + 1, 0);
    // Re-render on any flow change (auto-disposed by the host).
    useEffect(() => host.flow.subscribe(force), []);

    const nodes = host.flow.getNodes();
    const edges = host.flow.getEdges();
    const byId = new Map(nodes.map((n) => [n.id, n]));

    // Highlight a link AND its two endpoint blocks, animate the link, and frame
    // them. The panel stays open so you can hop between connections.
    const focusEdge = (edgeId: string, source: string, target: string) => {
      const cur = host.flow.getNodes();
      host.flow.setNodes(
        cur.map((n) => {
          const sel = n.id === source || n.id === target;
          return n.selected === sel ? n : { ...n, selected: sel };
        }),
      );
      host.flow.setEdges(
        host.flow.getEdges().map((e) => {
          const on = e.id === edgeId;
          // animation is driven by `.selected` in CSS, so it stops on deselect
          return e.selected === on && !e.animated ? e : { ...e, selected: on, animated: false };
        }),
      );
      host.flow.selectEdge(edgeId);
      host.flow.fitView({
        nodes: [{ id: source }, { id: target }],
        duration: 420,
        padding: 0.6,
        maxZoom: 1.4,
      });
    };

    return (
      <div className="side-panel cnx-panel" role="dialog" aria-label="Connexions">
        <div className="side-head">
          <Icon icon="mdi:vector-link" width={16} height={16} />
          <span className="side-title">Connexions</span>
          <button
            type="button"
            className="side-close"
            onClick={() => host.ui.closePanel()}
            aria-label="Fermer"
          >
            <Icon icon="mdi:close" width={16} height={16} />
          </button>
        </div>

        <p className="cnx-summary muted">
          {nodes.length} nœud{nodes.length > 1 ? 's' : ''} · {edges.length} lien
          {edges.length > 1 ? 's' : ''}
        </p>

        <div className="cnx-body">
          {edges.length === 0 ? (
            <p className="cnx-empty">
              Aucun lien pour l'instant. Relie deux blocs en tirant depuis un bord.
            </p>
          ) : (
            <table className="cnx-table">
              <thead>
                <tr>
                  <th>Source</th>
                  <th aria-label="vers" />
                  <th>Cible</th>
                  <th>Type</th>
                </tr>
              </thead>
              <tbody>
                {edges.map((e) => (
                  <tr
                    key={e.id}
                    className="cnx-row"
                    onClick={() => focusEdge(e.id, e.source, e.target)}
                    title="Surligner ce lien"
                  >
                    <td className="cnx-node">{nodeLabel(byId.get(e.source))}</td>
                    <td className="cnx-arrow">
                      <Icon icon="mdi:arrow-right" width={15} height={15} />
                    </td>
                    <td className="cnx-node">{nodeLabel(byId.get(e.target))}</td>
                    <td>
                      <span className="cnx-kind" data-kind={e.data?.edgeKind ?? 'sync'}>
                        {KIND_LABEL[e.data?.edgeKind ?? 'sync']}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  };
}
