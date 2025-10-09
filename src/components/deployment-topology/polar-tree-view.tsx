import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Zoom } from '@visx/zoom';
import { Group } from '@visx/group';
import { hierarchy, Tree } from '@visx/hierarchy';
import { LinkRadialStep } from '@visx/shape';
import { LinearGradient } from '@visx/gradient';
import { pointRadial } from 'd3-shape';
import { tree } from 'd3-hierarchy';

type NodeData = {
  id: string;
  name: string;
  type: 'cluster' | 'deployment' | 'route' | 'upstream';
  status?: 'healthy' | 'warning' | 'error';
  routeCount?: number;
  protocol?: string;
  auth?: string;
  weight?: number;
  children?: NodeData[];
};

type PolarTreeViewProps = {
  data: NodeData;
  width?: number;
  height?: number;
  selectedDeployment?: any;
  onNodeClick?: (node: NodeData | null) => void;
  hoveredNode?: { id: string; type: string } | null;
  setHoveredNode?: (node: { id: string; type: string } | null) => void;
  zoom?: any;
  searchMatchedNodeIds?: string[];
  isSearchActive?: boolean;
  onPositionMapUpdate?: (map: Record<string, { x: number; y: number }>) => void;
};

export default function PolarTreeView({
                                        data,
                                        width = 1200, // Varsayılan daha küçük bir değer
                                        height = 500, // Varsayılan daha küçük bir değer
                                        selectedDeployment,
                                        onNodeClick,
                                        hoveredNode,
                                        setHoveredNode,
                                        zoom,
                                        searchMatchedNodeIds = [],
                                        isSearchActive = false,
                                        onPositionMapUpdate
                                      }: PolarTreeViewProps) {
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    title: string;
    details: string[];
  } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomInstanceRef = useRef<any>(null);

  // Dinamik margin ve ölçeklendirme
  const scaleFactor = Math.min(width, height) / 600; // Referans 1200px genişlik
  const margin = {
    top: 10 * scaleFactor,
    left: 10 * scaleFactor,
    right: 10 * scaleFactor,
    bottom: 10 * scaleFactor
  };
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;
  const origin = { x: innerWidth / 2, y: innerHeight / 2 };
  const sizeWidth = 2 * Math.PI;
  const sizeHeight = Math.min(innerWidth, innerHeight) / 2 - 40 * scaleFactor; // Margin de ölçeklendirildi

  const positionMap = useMemo(() => {
    const map: Record<string, { x: number; y: number }> = {};

    if (!data || !width || !height || sizeHeight <= 0 || isNaN(sizeHeight)) {
      return map;
    }

    try {
      const root = hierarchy(data, (d) => d?.children);

      const treeLayout = tree()
          .size([sizeWidth, sizeHeight])
          .separation((a, b) => (a.parent === b.parent ? 1 : 0.5) / a.depth);

      const treeRoot = treeLayout(root);

      treeRoot.descendants().forEach(node => {
        if (node.data && node.data.id) {
          const [radialX, radialY] = pointRadial(node.x, node.y);
          map[node.data.id] = {
            x: origin.x + radialX + margin.left,
            y: origin.y + radialY + margin.top
          };
        }
      });
    } catch (error) {
      console.error('Error building position map:', error);
    }

    return map;
  }, [data, width, height, origin.x, origin.y, margin.left, margin.top, sizeWidth, sizeHeight]);

  useEffect(() => {
    if (onPositionMapUpdate && Object.keys(positionMap).length > 0) {
      onPositionMapUpdate(positionMap);
    }
  }, [positionMap, onPositionMapUpdate]);

  useEffect(() => {
    const svgElement = svgRef.current;
    if (!svgElement || !zoomInstanceRef.current) return;

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const delta = -event.deltaY > 0 ? 0.2 : -0.2;
      const point = { x: event.clientX, y: event.clientY };
      zoomInstanceRef.current.scale({ scaleX: 1 + delta, scaleY: 1 + delta, point });
    };

    svgElement.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      svgElement.removeEventListener('wheel', handleWheel);
    };
  }, []);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedDeployment) {
        onNodeClick?.(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [selectedDeployment, onNodeClick]);

  const handleNodeClick = (node: any) => {
    if (onNodeClick) {
      onNodeClick(node.data);
    }
  };

  const getRouteColor = (authType?: string) => {
    return authType === 'OIDC' ? '#3b82f6' : '#f97316';
  };

  const getStatusColor = (status?: string) => {
    if (status === 'healthy') return '#10b981';
    if (status === 'warning') return '#f59e0b';
    return '#ef4444';
  };

  const isHighlighted = (nodeData: NodeData, parent?: NodeData) => {
    if (!hoveredNode) return false;
    if (hoveredNode.id === nodeData.id) return true;
    if (hoveredNode.type === 'route' && nodeData.type === 'upstream' && parent?.id === hoveredNode.id) {
      return true;
    }
    return false;
  };

  const isSearchMatched = (nodeId: string) => {
    return searchMatchedNodeIds.includes(nodeId);
  };

  if (!data || sizeHeight <= 0 || isNaN(sizeHeight)) {
    return (
        <div className="w-full h-full flex items-center justify-center bg-app-layout-editor">
          <div className="text-muted-foreground text-sm">Loading visualization...</div>
        </div>
    );
  }

  return (
      <div className="relative w-full h-full">
        {selectedDeployment && (
            <div className="absolute top-6 left-6 bg-app-layout-sidebar/90 backdrop-blur-sm px-4 py-2 rounded-lg border border-border z-50">
              <div className="text-xs text-muted-foreground mb-1">Gateway Cluster</div>
              <div className="text-sm font-semibold">Inbound Gateway Cluster</div>
            </div>
        )}

        {tooltip && (
            <div
                className="absolute bg-app-layout-sidebar/95 backdrop-blur-sm px-3 py-2 rounded-lg border border-border text-xs z-50 pointer-events-none"
                style={{ left: tooltip.x + 10 * scaleFactor, top: tooltip.y - 10 * scaleFactor }}
            >
              <div className="font-semibold mb-1" style={{ fontSize: 12 * scaleFactor }}>
                {tooltip.title}
              </div>
              {tooltip.details.map((detail, i) => (
                  <div key={i} className="text-muted-foreground" style={{ fontSize: 10 * scaleFactor }}>
                    {detail}
                  </div>
              ))}
            </div>
        )}

        <Zoom
            width={width}
            height={height}
            scaleXMin={0.5}
            scaleXMax={5}
            scaleYMin={0.5}
            scaleYMax={5}
            initialTransformMatrix={{
              scaleX: 1,
              scaleY: 1,
              translateX: 0,
              translateY: 0,
              skewX: 0,
              skewY: 0
            }}
        >
          {(zoomInstance) => {
            if (zoom) {
              zoom.setZoomRef(zoomInstance);
            }

            zoomInstanceRef.current = zoomInstance;

            return (
                <svg
                    ref={svgRef}
                    width={width}
                    height={height}
                    style={{ cursor: zoomInstance.isDragging ? 'grabbing' : 'grab' }}
                >
                  <defs>
                    <LinearGradient id="lg" from="#3b82f6" to="#8b5cf6" />
                  </defs>

                  <rect
                      width={width}
                      height={height}
                      fill="hsl(var(--background))"
                      onTouchStart={zoomInstance.dragStart}
                      onTouchMove={zoomInstance.dragMove}
                      onTouchEnd={zoomInstance.dragEnd}
                      onMouseDown={zoomInstance.dragStart}
                      onMouseMove={zoomInstance.dragMove}
                      onMouseUp={zoomInstance.dragEnd}
                      onMouseLeave={() => {
                        if (zoomInstance.isDragging) zoomInstance.dragEnd();
                      }}
                      style={{ touchAction: 'none', pointerEvents: 'all' }}
                  />

                  <Group top={margin.top} left={margin.left}>
                    <g transform={zoomInstance.toString()}>
                      <Tree
                          root={hierarchy(data, (d) => d?.children)}
                          size={[sizeWidth, sizeHeight]}
                          separation={(a, b) => (a.parent === b.parent ? 1 : 0.5) / a.depth}
                      >
                        {(tree) => (
                            <Group top={origin.y} left={origin.x}>
                              {tree.links().map((link, i) => {
                                const isLinkHighlighted = hoveredNode && (
                                    hoveredNode.id === link.source.data.id ||
                                    hoveredNode.id === link.target.data.id
                                );

                                const shouldDimLink = isSearchActive &&
                                    !isSearchMatched(link.source.data.id) &&
                                    !isSearchMatched(link.target.data.id);

                                return (
                                    <LinkRadialStep
                                        key={`link-${i}`}
                                        data={link}
                                        stroke={isLinkHighlighted ? "hsl(var(--muted-foreground))" : "hsl(var(--border))"}
                                        strokeWidth={isLinkHighlighted ? 1.8 * scaleFactor : 1.2 * scaleFactor}
                                        fill="none"
                                        percent={0.5}
                                        opacity={shouldDimLink ? 0.1 : (isLinkHighlighted ? 0.9 : 0.6)}
                                        style={{ transition: 'all 0.3s ease' }}
                                    />
                                );
                              })}

                              {tree.descendants().map((node, key) => {
                                const [radialX, radialY] = pointRadial(node.x, node.y);

                                const isCluster = node.depth === 0;
                                const isDeployment = node.depth === 1 && node.data.type === 'deployment';
                                const isRoute = node.data.type === 'route';
                                const isUpstream = node.data.type === 'upstream';

                                let nodeWidth = 48 * scaleFactor; // Varsayılan boyutlar ölçeklendirildi
                                let nodeHeight = 24 * scaleFactor;
                                let nodeColor = 'hsl(var(--card))';
                                let strokeColor = '#3b82f6';
                                let textColor = 'hsl(var(--foreground))';

                                if (isCluster) {
                                  nodeWidth = 84 * scaleFactor;
                                  nodeHeight = 42 * scaleFactor;
                                  nodeColor = 'url(#lg)';
                                  strokeColor = '#3b82f6';
                                  textColor = '#ffffff';
                                } else if (isDeployment) {
                                  nodeWidth = 66 * scaleFactor;
                                  nodeHeight = 33 * scaleFactor;
                                  strokeColor = getStatusColor(node.data.status);
                                } else if (isRoute) {
                                  nodeWidth = 60 * scaleFactor;
                                  nodeHeight = 30 * scaleFactor;
                                  strokeColor = getRouteColor(node.data.auth);
                                } else if (isUpstream) {
                                  nodeWidth = 51 * scaleFactor;
                                  nodeHeight = 24 * scaleFactor;
                                  strokeColor = '#10b981';
                                }

                                const isClickable = isDeployment || isRoute;
                                const highlighted = isHighlighted(node.data, node.parent?.data);

                                const searchMatched = isSearchMatched(node.data.id);
                                const shouldDim = isSearchActive && !searchMatched;

                                const finalStrokeColor = searchMatched ? '#fbbf24' : strokeColor;
                                const finalStrokeWidth = searchMatched ? 1.8 * scaleFactor : (highlighted ? 1.8 * scaleFactor : 1.2 * scaleFactor);
                                const finalOpacity = shouldDim ? 0.3 : (highlighted ? 1 : 0.95);

                                return (
                                    <Group
                                        top={radialY}
                                        left={radialX}
                                        key={key}
                                        style={{
                                          transition: 'all 0.3s ease',
                                          cursor: isClickable ? 'pointer' : 'default'
                                        }}
                                    >
                                      <rect
                                          height={nodeHeight}
                                          width={nodeWidth}
                                          y={-nodeHeight / 2}
                                          x={-nodeWidth / 2}
                                          fill={nodeColor}
                                          stroke={finalStrokeColor}
                                          strokeWidth={finalStrokeWidth}
                                          rx={4.8 * scaleFactor}
                                          opacity={finalOpacity}
                                          className={`${isClickable ? 'hover:opacity-80' : ''} ${searchMatched ? 'search-matched' : ''}`}
                                          onClick={() => isClickable && handleNodeClick(node)}
                                          onMouseEnter={(e) => {
                                            if (isClickable || isUpstream) {
                                              setHoveredNode?.({ id: node.data.id, type: node.data.type });
                                              const details = [];
                                              if (isDeployment) {
                                                details.push(`Status: ${node.data.status}`, `Routes: ${node.data.routeCount}`);
                                              } else if (isRoute) {
                                                details.push(`Protocol: ${node.data.protocol}`, `Auth: ${node.data.auth}`, `Upstreams: ${node.children?.length || 0}`);
                                              } else if (isUpstream) {
                                                details.push(`Weight: ${node.data.weight}`, `Type: Upstream Service`);
                                              }
                                              setTooltip({ x: e.clientX, y: e.clientY, title: node.data.name, details });
                                            }
                                          }}
                                          onMouseLeave={() => {
                                            setHoveredNode?.(null);
                                            setTooltip(null);
                                          }}
                                          style={{ transition: 'all 0.3s ease' }}
                                      />

                                      <text
                                          dy=".33em"
                                          fontSize={Math.max(isCluster ? 8.4 * scaleFactor : isDeployment ? 6.6 * scaleFactor : 5.4 * scaleFactor, 6)}
                                          fontFamily="Arial"
                                          textAnchor="middle"
                                          style={{ pointerEvents: 'none' }}
                                          fill={textColor}
                                          fontWeight={isCluster || isDeployment ? 'bold' : 'normal'}
                                          opacity={finalOpacity}
                                      >
                                        {node.data.name.length > 15
                                            ? node.data.name.substring(0, 12) + '...'
                                            : node.data.name}
                                      </text>

                                      {isDeployment && node.data.routeCount && (
                                          <text dy="0.9em" fontSize={Math.max(4.8 * scaleFactor, 5)} fontFamily="Arial" textAnchor="middle" style={{ pointerEvents: 'none' }} fill="hsl(var(--muted-foreground))" opacity={finalOpacity}>
                                            {node.data.routeCount} routes
                                          </text>
                                      )}

                                      {isDeployment && node.data.status && (
                                          <circle cx={nodeWidth / 2 - 6 * scaleFactor} cy={-nodeHeight / 2 + 6 * scaleFactor} r={2.4 * scaleFactor} fill={getStatusColor(node.data.status)} opacity={finalOpacity} />
                                      )}

                                      {isRoute && node.data.protocol && (
                                          <>
                                            <rect x={-15 * scaleFactor} y={nodeHeight / 2 - 12 * scaleFactor} width={30 * scaleFactor} height={8.4 * scaleFactor} rx={4.2 * scaleFactor} fill={getRouteColor(node.data.auth)} opacity={shouldDim ? 0.1 : 0.3} />
                                            <text dy="-0.4em" fontSize={Math.max(4.8 * scaleFactor, 5)} fontFamily="Arial" textAnchor="middle" style={{ pointerEvents: 'none' }} fill={getRouteColor(node.data.auth)} opacity={finalOpacity}>
                                              {node.data.protocol}
                                            </text>
                                          </>
                                      )}

                                      {isUpstream && node.data.weight && (
                                          <text dy="0.78em" fontSize={Math.max(4.2 * scaleFactor, 4)} fontFamily="Arial" textAnchor="middle" style={{ pointerEvents: 'none' }} fill="#4ade80" opacity={finalOpacity}>
                                            {node.data.weight}
                                          </text>
                                      )}

                                      {isClickable && !selectedDeployment && (
                                          <text dy="1.2em" fontSize={Math.max(4.2 * scaleFactor, 4)} fontFamily="Arial" textAnchor="middle" style={{ pointerEvents: 'none' }} fill="hsl(var(--muted-foreground))" opacity={finalOpacity}>
                                            click to expand
                                          </text>
                                      )}
                                    </Group>
                                );
                              })}
                            </Group>
                        )}
                      </Tree>
                    </g>
                  </Group>
                </svg>
            );
          }}
        </Zoom>

        {selectedDeployment && (
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-app-layout-sidebar/90 backdrop-blur-sm px-4 py-2 rounded-lg text-xs text-muted-foreground z-50">
              Press <kbd className="px-2 py-1 bg-app-layout-input rounded">ESC</kbd> or click Back to go back
            </div>
        )}
      </div>
  );
}