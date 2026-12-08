System.register(["jimu-core/emotion", "jimu-core", "jimu-arcgis"], function (e, t) {
  var r = {}, o = {}, i = {};
  return {
    setters: [
      function (e) { r.jsx = e.jsx; r.jsxs = e.jsxs; },
      function (e) { o.React = e.React; },
      function (e) { i.JimuMapViewComponent = e.JimuMapViewComponent; }
    ],
    execute: function () {
      e((() => {
        var e = {
          686(e) { "use strict"; e.exports = i; },
          244(e) { "use strict"; e.exports = o; },
          386(e) { "use strict"; e.exports = r; }
        };
        var t = {};
        function n(r) {
          var o = t[r];
          if (void 0 !== o) return o.exports;
          var i = t[r] = { exports: {} };
          return e[r](i, i.exports, n), i.exports;
        }
        n.d = (e, t) => {
          for (var r in t) n.o(t, r) && !n.o(e, r) && Object.defineProperty(e, r, { enumerable: !0, get: t[r] });
        };
        n.o = (e, t) => Object.prototype.hasOwnProperty.call(e, t);
        n.r = e => {
          "undefined" != typeof Symbol && Symbol.toStringTag && Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
          Object.defineProperty(e, "__esModule", { value: !0 });
        };
        n.p = "";
        var l = {};
        n.p = window.jimuConfig.baseUrl;

        (() => {
          "use strict";
          n.r(l);
          n.d(l, { __set_webpack_public_path__: () => setPublicPath, default: () => RelateHybridFilterWidget });

          var jsxRuntime = n(386);
          var jimuCore = n(244);
          var jimuArcgis = n(686);
          const { useState, useEffect, useRef } = jimuCore.React;

          // --- Candidate Field Lists ---
          const PARCEL_FIELDS = ["PARCELID", "PARCEL_ID", "parcelid", "parcel_id", "Parcel_ID", "PARCEL_IDS", "parcel_ids", "GEOCODE", "geocode", "GEOCODES", "geocodes", "PARCEL", "parcel", "PARCEL_NUM", "PARCEL_NO", "TAXID", "PARID"];
          const WR_ID_FIELDS = ["WR_NUMBER", "wr_number", "WR_NUMBERS", "wr_numbers", "WATER_RIGHT_NUMBER", "water_right_number", "wtr_id", "WTR_ID", "WTR_IDS", "wtr_ids", "wr_id", "WR_ID", "WR_IDS", "wr_ids", "wrkey", "WRKEY", "WR_KEY", "WRGT_ID_SEQ", "WRNUM", "WR_NUM"];
          const POD_OID_FIELDS = ["POD_OBJECTIDS", "pod_objectids", "POD_OBJECTID", "pod_objectid", "POD_OID", "pod_oid"];
          const OWNER_FIELDS = ["OWNERS", "owners", "OWNER", "owner", "OWNER_NAME", "owner_name", "OwnerName", "PRIMARY_OWNER", "WR_OWNER", "NAME"];
          const STREAM_FIELDS = ["gnis_name", "GNIS_NAME", "source_name", "SOURCE_NAME", "STREAM_NAME", "stream_name"];
          const DITCH_LAYER_FIELDS = ["DITCH_NAME", "ditch_name", "NAME", "name", "CANAL_NAME", "canal_name"];
          const POD_DITCH_FIELDS = ["DITCH", "ditch", "DITCH_NAME", "ditch_name", "CANAL_NAME", "canal_name", "CONVEYANCE_NAME", "conveyance_name", "DITCHES", "ditches"];
          const IRRIG_LABEL_FIELDS = ["DITCH_NAME", "ditch_name", "SOURCE_NAME", "source_name", "STREAM_NAME", "stream_name", "NAME", "name", "IRRIG_TYPE", "irrig_type", "TYPE", "type", "ACRES", "acres", "GISAcres", "TOTAL_ACRES"];

          // --- Core Normalization & Geometry Helpers ---
          const normAlnum = val => val == null ? "" : String(val).trim().toUpperCase().replace(/[^A-Z0-9]/g, "");

          const getAttr = (feat, candidates) => {
            if (!feat?.attributes) return null;
            for (const cand of candidates) {
              for (const key of Object.keys(feat.attributes)) {
                if (key.toLowerCase() === cand.toLowerCase() && feat.attributes[key] !== null && feat.attributes[key] !== undefined) {
                  const s = String(feat.attributes[key]).trim();
                  if (s.length > 0) return s;
                }
              }
            }
            return null;
          };

          const findField = (layer, candidates) => {
            const names = (layer?.fields || []).map(f => f.name);
            for (const cand of candidates) {
              const found = names.find(n => n.toLowerCase() === cand.toLowerCase());
              if (found) return found;
            }
            return null;
          };

          const findAllFields = (layer, candidates) => {
            const fields = layer?.fields || [];
            const matched = [];
            const seen = new Set();
            for (const cand of candidates) {
              const f = fields.find(fld => fld.name.toLowerCase() === cand.toLowerCase());
              if (f && !seen.has(f.name.toLowerCase())) {
                seen.add(f.name.toLowerCase());
                matched.push(f);
              }
            }
            return matched;
          };

          const buildOutFields = (layer, fieldLists) => {
            const names = (layer?.fields || []).map(f => f.name).filter(Boolean);
            if (names.length === 0) return ["*"];
            const out = new Set();
            const oid = layer?.objectIdField || "OBJECTID";
            const oidMatch = names.find(n => n.toLowerCase() === oid.toLowerCase());
            if (oidMatch) out.add(oidMatch);
            for (const list of fieldLists) {
              for (const cand of list) {
                const m = names.find(n => n.toLowerCase() === cand.toLowerCase());
                if (m) out.add(m);
              }
            }
            return out.size > 0 ? Array.from(out) : ["*"];
          };

          const pointToPolylineDistMeters = (pt, polyline) => {
            if (!pt || typeof pt.x !== "number" || typeof pt.y !== "number" || !Array.isArray(polyline?.paths)) return 0;
            const wkid = pt.spatialReference?.wkid || polyline.spatialReference?.wkid || 0;
            let sx = 1, sy = 1;
            if (wkid === 4326 || wkid === 4269 || (Math.abs(pt.x) <= 180 && Math.abs(pt.y) <= 90)) {
              sy = 110540;
              sx = 111320 * Math.cos(pt.y * Math.PI / 180);
            } else if (wkid === 3857 || wkid === 102100 || wkid === 102113) {
              const lat = 2 * Math.atan(Math.exp(pt.y / 6378137)) - Math.PI / 2;
              const c = Math.cos(lat);
              sx = c;
              sy = c;
            } else if (wkid === 2256 || wkid === 102700 || wkid === 103094) {
              sx = 0.3048;
              sy = 0.3048;
            }
            const px = pt.x * sx, py = pt.y * sy;
            let minSq = Infinity;
            for (const path of polyline.paths) {
              if (!Array.isArray(path) || path.length === 0) continue;
              if (path.length === 1) {
                const dx = path[0][0] * sx - px, dy = path[0][1] * sy - py;
                minSq = Math.min(minSq, dx * dx + dy * dy);
                continue;
              }
              for (let idx = 0; idx < path.length - 1; idx++) {
                const x1 = path[idx][0] * sx, y1 = path[idx][1] * sy;
                const vx = path[idx + 1][0] * sx - x1, vy = path[idx + 1][1] * sy - y1;
                const lenSq = vx * vx + vy * vy;
                let tVal = lenSq > 0 ? ((px - x1) * vx + (py - y1) * vy) / lenSq : 0;
                if (tVal < 0) tVal = 0; else if (tVal > 1) tVal = 1;
                const dx = x1 + tVal * vx - px, dy = y1 + tVal * vy - py;
                const dSq = dx * dx + dy * dy;
                if (dSq < minSq) minSq = dSq;
              }
            }
            return minSq === Infinity ? 0 : Math.sqrt(minSq);
          };

          const simplifyPaths = (paths, sr) => {
            if (!Array.isArray(paths)) return [];
            const wkid = sr?.wkid || 0;
            const tolSq = (wkid === 4326 || wkid === 4269) ? 9e-10 : 9;
            return paths.map(path => {
              if (!Array.isArray(path) || path.length <= 3) return path;
              const res = [path[0]];
              let prev = path[0];
              for (let idx = 1; idx < path.length - 1; idx++) {
                const cur = path[idx];
                const dx = cur[0] - prev[0], dy = cur[1] - prev[1];
                if (dx * dx + dy * dy >= tolSq) {
                  res.push(cur);
                  prev = cur;
                }
              }
              res.push(path[path.length - 1]);
              return res;
            });
          };

          const sqlEsc = val => String(val).replace(/'/g, "''").trim();
          const sqlLike = (col, val) => `UPPER(${col}) LIKE UPPER('%${sqlEsc(val)}%')`;
          const sqlEq = (col, val) => `UPPER(${col}) = UPPER('${sqlEsc(val)}')`;

          const parcelVariants = raw => {
            const norm = normAlnum(raw);
            const set = new Set();
            if (raw && String(raw).trim()) set.add(String(raw).trim());
            if (norm) set.add(norm);
            if (norm.length === 17) {
              set.add(`${norm.slice(0, 2)}-${norm.slice(2, 6)}-${norm.slice(6, 8)}-${norm.slice(8, 9)}-${norm.slice(9, 11)}-${norm.slice(11, 13)}-${norm.slice(13, 17)}`);
            }
            return Array.from(set);
          };

          const splitDitchNames = raw => raw ? String(raw).split(/[,;|]/).map(s => s.trim()).filter(s => s.length > 1) : [];

          const stripDitchSuffix = name => {
            const stripped = name.replace(/\s*\b(DITCHES|DITCH|CANAL|LATERAL|FLUME|PIPELINE)\b\s*$/i, "").trim();
            return stripped.length > 1 && stripped.toLowerCase() !== name.toLowerCase() ? stripped : null;
          };

          const safeLoad = async layer => {
            try {
              if (layer && typeof layer.load === "function") await layer.load();
            } catch (_) {}
          };

          const getOid = (feat, layer) => {
            const oidField = layer?.objectIdField || "OBJECTID";
            const attrs = feat?.attributes || {};
            const val = attrs[oidField] ?? attrs.OBJECTID ?? attrs.FID ?? attrs.fid;
            return val !== undefined && val !== null && Number.isFinite(Number(val)) ? Number(val) : null;
          };

          const dedupeFeatures = (features, layer) => {
            const map = new Map();
            for (const feat of features || []) {
              if (!feat) continue;
              if (layer && !feat.layer) feat.layer = layer;
              const oid = getOid(feat, layer);
              const key = oid !== null ? oid : feat;
              if (!map.has(key)) map.set(key, feat);
            }
            return Array.from(map.values());
          };

          // --- CSV & Batch Input Parsing ---
          const parseCsvRows = text => {
            const rows = [];
            let row = [];
            let cur = "";
            let inQuotes = false;
            for (let idx = 0; idx < text.length; idx++) {
              const ch = text[idx];
              if (inQuotes) {
                if (ch === '"') {
                  if (text[idx + 1] === '"') {
                    cur += '"';
                    idx++;
                  } else {
                    inQuotes = false;
                  }
                } else {
                  cur += ch;
                }
              } else {
                if (ch === '"') {
                  inQuotes = true;
                } else if (ch === ",") {
                  row.push(cur.trim());
                  cur = "";
                } else if (ch === "\r" || ch === "\n") {
                  if (ch === "\r" && text[idx + 1] === "\n") idx++;
                  row.push(cur.trim());
                  if (row.some(cell => cell.length > 0)) rows.push(row);
                  row = [];
                  cur = "";
                } else {
                  cur += ch;
                }
              }
            }
            row.push(cur.trim());
            if (row.some(cell => cell.length > 0)) rows.push(row);
            return rows;
          };

          const extractIdsFromCsv = csvText => {
            const rows = parseCsvRows(csvText);
            if (rows.length === 0) return { ids: [], columnUsed: null, duplicatesRemoved: 0 };
            const headers = rows[0].map(h => h.replace(/^\uFEFF/, "").trim());
            const headerLower = headers.map(h => h.toLowerCase());
            const preferred = [
              "water right number", "wr_number", "wr number", "wrnum",
              "water right id", "wtr_id", "wr_id", "water right key", "wrkey"
            ];
            let colIdx = -1;
            for (const p of preferred) {
              const found = headerLower.indexOf(p);
              if (found !== -1) { colIdx = found; break; }
            }
            const hasHeader = colIdx !== -1;
            if (colIdx === -1) colIdx = 0;
            const startRow = hasHeader ? 1 : 0;
            const seen = new Set();
            const ids = [];
            let dupes = 0;
            for (let rIdx = startRow; rIdx < rows.length; rIdx++) {
              const val = (rows[rIdx][colIdx] || "").trim();
              if (!val) continue;
              const norm = val.toUpperCase();
              if (seen.has(norm)) { dupes++; continue; }
              seen.add(norm);
              ids.push(val);
            }
            return { ids, columnUsed: hasHeader ? headers[colIdx] : "Column 1", duplicatesRemoved: dupes };
          };

          const parseIdInput = raw => {
            if (!raw) return [];
            const parts = String(raw).split(/[\r\n,;]+/).map(s => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
            const seen = new Set();
            const out = [];
            for (const p of parts) {
              const k = p.toUpperCase();
              if (!seen.has(k)) { seen.add(k); out.push(p); }
            }
            return out;
          };

          const extractNumericWrId = token => {
            const trimmed = String(token).trim();
            if (/^\d+$/.test(trimmed)) return Number(trimmed);
            // Montana Water Right Number format e.g. "76G 32360 00" or "76G 30005815" or "76G-32360-00"
            const m = trimmed.match(/^[0-9]{2}[A-Za-z]{1,2}[\s\-]+(\d+)(?:[\s\-]+\d+)?$/);
            if (m) return Number(m[1]);
            return null;
          };

          // --- GeoJSON & CSV Export Helpers ---
          const webMercatorToWgs84 = (x, y) => {
            const lon = (x / 20037508.34) * 180;
            let lat = (y / 20037508.34) * 180;
            lat = (180 / Math.PI) * (2 * Math.atan(Math.exp((lat * Math.PI) / 180)) - Math.PI / 2);
            return [lon, lat];
          };

          const projectCoord = (coord, wkid) => {
            if (!Array.isArray(coord) || coord.length < 2) return coord;
            if (wkid === 3857 || wkid === 102100 || wkid === 102113) {
              const [lon, lat] = webMercatorToWgs84(coord[0], coord[1]);
              return coord.length > 2 ? [lon, lat, coord[2]] : [lon, lat];
            }
            return coord;
          };

          const ringSignedArea = ring => {
            let area = 0;
            for (let idx = 0; idx < ring.length - 1; idx++) {
              area += (ring[idx + 1][0] - ring[idx][0]) * (ring[idx + 1][1] + ring[idx][1]);
            }
            return area / 2;
          };

          const closeRing = ring => {
            if (!Array.isArray(ring) || ring.length === 0) return ring;
            const first = ring[0], last = ring[ring.length - 1];
            if (first[0] !== last[0] || first[1] !== last[1]) return [...ring, first];
            return ring;
          };

          const pointInRing = (pt, ring) => {
            let inside = false;
            for (let a = 0, b = ring.length - 1; a < ring.length; b = a++) {
              const xi = ring[a][0], yi = ring[a][1];
              const xj = ring[b][0], yj = ring[b][1];
              const intersect = ((yi > pt[1]) !== (yj > pt[1])) && (pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi);
              if (intersect) inside = !inside;
            }
            return inside;
          };

          const esriGeomToGeoJson = geom => {
            if (!geom) return null;
            const wkid = geom.spatialReference?.wkid || 0;
            if (geom.type === "point" || (typeof geom.x === "number" && typeof geom.y === "number")) {
              const coords = projectCoord(geom.z !== undefined ? [geom.x, geom.y, geom.z] : [geom.x, geom.y], wkid);
              return { type: "Point", coordinates: coords };
            }
            if (geom.type === "multipoint" || Array.isArray(geom.points)) {
              return { type: "MultiPoint", coordinates: (geom.points || []).map(c => projectCoord(c, wkid)) };
            }
            if (geom.type === "polyline" || Array.isArray(geom.paths)) {
              const paths = (geom.paths || []).map(p => p.map(c => projectCoord(c, wkid))).filter(p => p.length > 0);
              if (paths.length === 0) return null;
              return paths.length === 1
                ? { type: "LineString", coordinates: paths[0] }
                : { type: "MultiLineString", coordinates: paths };
            }
            if (geom.type === "polygon" || Array.isArray(geom.rings)) {
              const rings = (geom.rings || []).map(rg => closeRing(rg.map(c => projectCoord(c, wkid)))).filter(rg => rg.length >= 4);
              if (rings.length === 0) return null;
              // Esri polygons: clockwise (signedArea > 0) = outer ring, counter-clockwise (signedArea < 0) = hole
              // RFC 7946 GeoJSON: outer ring CCW, hole CW
              const outers = [];
              const holes = [];
              for (const rg of rings) {
                const area = ringSignedArea(rg);
                if (area >= 0) {
                  outers.push([rg.slice().reverse()]);
                } else {
                  holes.push(rg.slice().reverse());
                }
              }
              if (outers.length === 0) {
                // Fallback if all rings had negative area
                return { type: "Polygon", coordinates: rings };
              }
              for (const hole of holes) {
                const container = outers.find(poly => pointInRing(hole[0], poly[0]));
                if (container) container.push(hole);
                else outers.push([hole.slice().reverse()]);
              }
              return outers.length === 1
                ? { type: "Polygon", coordinates: outers[0] }
                : { type: "MultiPolygon", coordinates: outers };
            }
            return null;
          };

          const featuresToGeoJson = (features, layerName) => ({
            type: "FeatureCollection",
            name: layerName,
            features: (features || []).map(f => ({
              type: "Feature",
              properties: f?.attributes ? Object.assign({}, f.attributes) : {},
              geometry: esriGeomToGeoJson(f?.geometry)
            }))
          });

          const featuresToCsv = features => {
            if (!features || features.length === 0) return "";
            const keySet = new Set();
            for (const f of features) {
              Object.keys(f?.attributes || {}).forEach(k => keySet.add(k));
            }
            const keys = Array.from(keySet);
            const escCell = v => {
              if (v === null || v === undefined) return "";
              const s = String(v);
              return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
            };
            const lines = [keys.map(escCell).join(",")];
            for (const f of features) {
              const attrs = f?.attributes || {};
              lines.push(keys.map(k => escCell(attrs[k])).join(","));
            }
            return lines.join("\r\n");
          };

          const downloadBlob = (filename, content, mimeType) => {
            const blob = new Blob([content], { type: mimeType });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          };

          const fetchFullFeaturesForExport = async (layer, features) => {
            if (!layer || !features || features.length === 0) return features || [];
            const oids = Array.from(new Set(features.map(f => getOid(f, layer)).filter(id => id !== null)));
            if (oids.length === 0) return features;
            try {
              await safeLoad(layer);
              const collected = [];
              for (let idx = 0; idx < oids.length; idx += 250) {
                const chunk = oids.slice(idx, idx + 250);
                const q = layer.createQuery();
                q.objectIds = chunk;
                q.outFields = ["*"];
                q.returnGeometry = true;
                q.outSpatialReference = { wkid: 4326 };
                const res = await layer.queryFeatures(q);
                if (res?.features?.length) collected.push(...res.features);
              }
              return collected.length > 0 ? dedupeFeatures(collected, layer) : features;
            } catch (err) {
              console.warn(`[Export] Full re-query failed for ${layer.title}, using cached features:`, err);
              return features;
            }
          };

          // --- Main Widget Component ---
          function RelateHybridFilterWidget(props) {
            const [jimuMapView, setJimuMapView] = useState(null);
            const [loading, setLoading] = useState(false);
            const [statusMsg, setStatusMsg] = useState("Click a POD point or POU parcel on the map, or use Batch Trace & Export.");
            const [chain, setChain] = useState({
              streamFeatures: [],
              podFeatures: [],
              activePOD: null,
              ditchFeatures: [],
              irrigationPolyFeatures: [],
              pouFeatures: [],
              activePOU: null,
              selectionType: null
            });
            const [selectedItemId, setSelectedItemId] = useState(null);
            const [diagnostics, setDiagnostics] = useState([]);
            const [autoZoom, setAutoZoom] = useState(props.config?.autoZoom !== false);

            // Batch Trace & Export state
            const [batchOpen, setBatchOpen] = useState(false);
            const [batchMode, setBatchMode] = useState("ids"); // "ids" | "owner"
            const [batchInput, setBatchInput] = useState("");
            const [ownerInput, setOwnerInput] = useState("ARCO ENVIRONMENTAL REMEDIATION");
            const [csvSummary, setCsvSummary] = useState("");
            const [exportPrefix, setExportPrefix] = useState("AERL_WaterRights");
            const [includeLayers, setIncludeLayers] = useState({
              pod: true,
              pou: true,
              ditch: true,
              stream: false,
              irrig: false
            });
            const [exporting, setExporting] = useState(false);
            const [copyMsg, setCopyMsg] = useState("");

            const graphicsRef = useRef([]);
            const highlightsRef = useRef([]);
            const layerViewCache = useRef(new Map());
            const traceCache = useRef(new Map());
            const filterStateRef = useRef({});
            const fileInputRef = useRef(null);

            const getLayerView = async layer => {
              if (!layer || !jimuMapView?.view || typeof jimuMapView.view.whenLayerView !== "function") return null;
              if (layerViewCache.current.has(layer)) return layerViewCache.current.get(layer);
              try {
                const lv = await jimuMapView.view.whenLayerView(layer);
                if (lv) layerViewCache.current.set(layer, lv);
                return lv || null;
              } catch (_) {
                return null;
              }
            };

            useEffect(() => {
              layerViewCache.current.clear();
              traceCache.current.clear();
            }, [jimuMapView]);

            const clearGraphics = () => {
              if (graphicsRef.current.length > 0 && jimuMapView?.view?.graphics) {
                try { jimuMapView.view.graphics.removeMany(graphicsRef.current); }
                catch (_) { try { jimuMapView.view.graphics.removeAll(); } catch (_) {} }
                graphicsRef.current = [];
              }
              if (highlightsRef.current.length > 0) {
                highlightsRef.current.forEach(h => { try { h.remove(); } catch (_) {} });
                highlightsRef.current = [];
              }
            };

            const resetLayerFilters = () => {
              Object.values(filterStateRef.current).forEach(({ layer, layerView, useLvFilter, originalExp, originalLvFilter }) => {
                try {
                  if (useLvFilter && layerView) layerView.filter = originalLvFilter || null;
                  else if (layer) layer.definitionExpression = originalExp || null;
                } catch (err) {
                  console.warn("Error resetting layer filter:", err);
                }
              });
              filterStateRef.current = {};
            };

            const discoverLayers = () => {
              if (!jimuMapView?.view?.map) {
                return { podLayer: null, pouLayer: null, streamLayer: null, ditchLayer: null, irrigationPolyLayer: null };
              }
              const all = jimuMapView.view.map.allLayers.toArray().filter(ly => ly.type === "feature");
              jimuMapView.view.map.allLayers.forEach(ly => {
                if (ly?.allSublayers && typeof ly.allSublayers.forEach === "function") {
                  ly.allSublayers.forEach(sub => {
                    if (sub && typeof sub.queryFeatures === "function") all.push(sub);
                  });
                }
              });
              const used = new Set();
              const pick = (...matchers) => {
                for (const fn of matchers) {
                  const found = all.find(ly => !used.has(ly) && fn(ly));
                  if (found) { used.add(found); return found; }
                }
                return null;
              };
              const titleMatches = re => ly => !!ly.title && re.test(ly.title);
              const isPoly = ly => !ly.geometryType || ly.geometryType === "polygon";

              const podLayer = pick(
                titleMatches(/points of diversion|point of diversion/i),
                titleMatches(/diversion|\bpod\b/i),
                ly => ly.geometryType === "point"
              );
              const pouLayer = pick(
                titleMatches(/places of use parcels|places of use|place of use/i),
                titleMatches(/\bpou\b/i)
              );
              const ditchLayer = pick(
                titleMatches(/wr - wrs ditches|wrs ditches/i),
                ly => (!ly.geometryType || ly.geometryType === "polyline") && titleMatches(/ditch|ditches|canal|canals|lateral/i)(ly)
              );
              const streamLayer = pick(
                titleMatches(/montana hydrography nhdflowline|nhdflowline/i),
                ly => (!ly.geometryType || ly.geometryType === "polyline") && titleMatches(/hydrography|stream|streams|river|rivers|flowline|creek/i)(ly)
              );
              const irrigationPolyLayer = pick(
                titleMatches(/montana statewide irrigation dataset|statewide irrigation dataset/i),
                ly => isPoly(ly) && titleMatches(/wr\s*-\s*wrs.*irrigat|wrs.*irrigat|irrigation\s*polygons?|irrigated\s*lands?|irrigated\s*polygons?|irrigated\s*areas?|wrs.*polygons?/i)(ly),
                ly => isPoly(ly) && titleMatches(/irrigat|\bwrs\b/i)(ly),
                ly => ly.geometryType === "polygon" && !!ly.title && !/places of use|\bpou\b|district|county|boundary|section|township|cadastral|parcel/i.test(ly.title)
              );

              return { podLayer, pouLayer, streamLayer, ditchLayer, irrigationPolyLayer };
            };

            const hydrateFeature = async (layer, graphic, kind) => {
              try {
                const hasId = !!(getAttr(graphic, PARCEL_FIELDS) || getAttr(graphic, WR_ID_FIELDS));
                const hasStream = kind === "POU" || !!getAttr(graphic, STREAM_FIELDS);
                if (graphic?.geometry && hasId && hasStream) {
                  if (!graphic.layer) graphic.layer = layer;
                  return graphic;
                }
                const oid = getOid(graphic, layer);
                if (oid !== null) {
                  await safeLoad(layer);
                  const q = layer.createQuery();
                  q.objectIds = [oid];
                  q.outFields = buildOutFields(layer, [PARCEL_FIELDS, WR_ID_FIELDS, STREAM_FIELDS, POD_DITCH_FIELDS]);
                  q.returnGeometry = true;
                  const res = await layer.queryFeatures(q);
                  if (res.features?.length > 0) {
                    if (!res.features[0].layer) res.features[0].layer = layer;
                    return res.features[0];
                  }
                }
              } catch (err) {
                console.warn("Full feature query failed:", err);
              }
              return graphic;
            };

            const applyLayerFilter = async (layer, features) => {
              if (!layer) return;
              if (!filterStateRef.current[layer.id]) {
                const lv = await getLayerView(layer);
                const useLv = !!(lv && "filter" in lv);
                filterStateRef.current[layer.id] = {
                  layer,
                  layerView: lv,
                  useLvFilter: useLv,
                  originalExp: layer.definitionExpression || null,
                  originalLvFilter: (useLv && lv.filter) || null,
                  appliedIds: []
                };
              }
              const st = filterStateRef.current[layer.id];
              const oidField = layer.objectIdField || "OBJECTID";
              const safeOid = /^[A-Za-z0-9_]+$/.test(oidField) ? oidField : "OBJECTID";
              const ids = (features || []).map(f => Number(f?.attributes?.[oidField])).filter(Number.isFinite);
              const merged = Array.from(new Set([...st.appliedIds, ...ids]));
              st.appliedIds = merged;
              const maxIds = st.useLvFilter ? 5000 : 900;
              if (merged.length > maxIds) {
                console.warn(`[Filter] ${merged.length} ids for "${layer.title}" exceeds ${maxIds}; leaving layer unfiltered.`);
                delete filterStateRef.current[layer.id];
                return;
              }
              const where = merged.length > 0 ? `${safeOid} IN (${merged.join(",")})` : "1=0";
              if (st.useLvFilter && st.layerView) {
                const origWhere = st.originalLvFilter?.where;
                st.layerView.filter = { where: origWhere && where !== "1=0" ? `(${origWhere}) AND (${where})` : where };
              } else {
                const origExp = st.originalExp;
                layer.definitionExpression = where === "1=0" ? "1=0" : (origExp ? `(${origExp}) AND (${where})` : where);
              }
            };

            const queryWaterway = async (layer, nameGroups, candidateFields, podGeom, bufDist, label, strategy) => {
              if (!layer) return { features: [], note: `${label} layer not found in this map` };
              await safeLoad(layer);
              const nameField = findField(layer, candidateFields);
              const oidField = layer.objectIdField || "OBJECTID";
              const outFields = buildOutFields(layer, [candidateFields]);
              const notes = [];
              const cleanGroups = nameGroups
                .map(grp => Array.from(new Set(grp.filter(v => !!v && String(v).trim().length > 1))))
                .filter(grp => grp.length > 0);

              const byName = async () => {
                if (cleanGroups.length === 0) { notes.push("POD carries no usable name"); return []; }
                if (!nameField) { notes.push(`no name field on layer (looked for ${candidateFields.slice(0, 4).join(", ")})`); return []; }
                for (const grp of cleanGroups) {
                  try {
                    const q = layer.createQuery();
                    q.where = grp.map(val => sqlLike(nameField, val)).join(" OR ");
                    if (podGeom) {
                      q.geometry = podGeom;
                      q.distance = 5000;
                      q.units = "meters";
                      q.spatialRelationship = "intersects";
                    }
                    q.outFields = outFields;
                    q.returnGeometry = true;
                    q.num = 500;
                    const res = await layer.queryFeatures(q);
                    if (res.features?.length) {
                      const dedup = dedupeFeatures(res.features, layer);
                      notes.push(`${nameField} ~ ${grp.map(v => `"${v}"`).join(" | ")} => ${dedup.length} feature(s)`);
                      return dedup;
                    }
                  } catch (err) {
                    notes.push(`name query failed (${err?.message || err})`);
                    console.warn(`[${label}] name query failed:`, err);
                    return [];
                  }
                  notes.push(`name ${grp.map(v => `"${v}"`).join(" / ")} matched nothing within 5 km`);
                }
                return [];
              };

              const bySpatial = async () => {
                if (!podGeom) { notes.push("POD has no geometry to search from"); return []; }
                const radii = Array.from(new Set([bufDist, 4 * bufDist, 10 * bufDist, 1000])).filter(v => v > 0).sort((a, b) => a - b);
                const maxR = radii[radii.length - 1];
                try {
                  const q = layer.createQuery();
                  q.geometry = podGeom;
                  q.distance = maxR;
                  q.units = "meters";
                  q.spatialRelationship = "intersects";
                  q.outFields = outFields;
                  q.returnGeometry = true;
                  q.num = 60;
                  const feats = (await layer.queryFeatures(q)).features || [];
                  if (feats.length === 0) { notes.push(`nothing within ${maxR} m of the POD`); return []; }
                  feats.forEach(f => { if (!f.layer) f.layer = layer; });
                  if (podGeom.type === "point" || typeof podGeom.x === "number") {
                    const withDist = feats.map(f => ({ feature: f, dist: pointToPolylineDistMeters(podGeom, f.geometry) }));
                    for (const rad of radii) {
                      const hits = withDist.filter(item => item.dist <= rad).map(item => item.feature);
                      if (hits.length > 0) { notes.push(`matched within ${rad} m (${hits.length})`); return hits; }
                    }
                  }
                  notes.push(`matched within ${maxR} m (${feats.length})`);
                  return feats;
                } catch (err) {
                  notes.push(`${maxR} m search failed (${err?.message || err})`);
                  console.warn(`[${label}] spatial search failed:`, err);
                  return [];
                }
              };

              const order = strategy === "name-first" ? [byName, bySpatial] : [bySpatial, byName];
              for (const fn of order) {
                const hits = await fn();
                if (hits.length > 0) return { features: hits, note: notes.join("; ") };
              }
              return { features: [], note: notes.join("; ") };
            };

            const queryByNormalizedId = async (layer, candidateFields, val) => {
              await safeLoad(layer);
              const fld = findField(layer, candidateFields);
              if (!fld || !val) return [];
              const variants = parcelVariants(val);
              if (variants.length === 0) return [];
              try {
                const q = layer.createQuery();
                q.where = variants.map(v => sqlEq(fld, v)).join(" OR ");
                q.outFields = buildOutFields(layer, [PARCEL_FIELDS, WR_ID_FIELDS, STREAM_FIELDS, POD_DITCH_FIELDS]);
                q.returnGeometry = true;
                q.num = 500;
                const feats = (await layer.queryFeatures(q)).features || [];
                feats.forEach(f => { if (!f.layer) f.layer = layer; });
                const targetNorm = normAlnum(val);
                const exact = feats.filter(f => normAlnum(getAttr(f, candidateFields)) === targetNorm);
                return exact.length > 0 ? exact : feats;
              } catch (err) {
                console.warn("[ID match] failed:", err);
                return [];
              }
            };

            const querySpatialFallback = async (layer, geom, dist) => {
              if (!layer || !geom) return [];
              try {
                const q = layer.createQuery();
                q.geometry = geom;
                q.distance = dist;
                q.units = "meters";
                q.spatialRelationship = "intersects";
                q.outFields = buildOutFields(layer, [PARCEL_FIELDS, WR_ID_FIELDS, STREAM_FIELDS, POD_DITCH_FIELDS]);
                q.returnGeometry = true;
                q.num = 50;
                const feats = (await layer.queryFeatures(q)).features || [];
                feats.forEach(f => { if (!f.layer) f.layer = layer; });
                return feats;
              } catch (err) {
                console.warn("[Spatial match] failed:", err);
                return [];
              }
            };

            const queryIrrigationPolys = async (layer, streams, ditches) => {
              if (!layer) return { features: [], note: "Irrigation polygon layer not found in this map" };
              if (streams.length === 0 && ditches.length === 0) return { features: [], note: "no linked stream or ditch to intersect against" };
              await safeLoad(layer);
              const oidField = layer.objectIdField || "OBJECTID";
              const outFields = buildOutFields(layer, [IRRIG_LABEL_FIELDS]);
              const foundMap = new Map();
              const notes = [];
              const byWkid = new Map();
              for (const feat of [...streams, ...ditches]) {
                const geom = feat?.geometry;
                if (geom && Array.isArray(geom.paths) && geom.paths.length > 0) {
                  const key = String(geom.spatialReference?.wkid || "default");
                  if (!byWkid.has(key)) byWkid.set(key, []);
                  byWkid.get(key).push(geom);
                }
              }
              const mergedGeoms = [];
              byWkid.forEach(geoms => {
                for (let idx = 0; idx < geoms.length; idx += 60) {
                  const slice = geoms.slice(idx, idx + 60);
                  const sr = slice[0].spatialReference;
                  const combined = typeof slice[0].clone === "function" ? slice[0].clone() : { type: "polyline", paths: [], spatialReference: sr };
                  const allPaths = [];
                  slice.forEach(g => { if (Array.isArray(g.paths)) g.paths.forEach(p => allPaths.push(p)); });
                  combined.paths = simplifyPaths(allPaths, sr);
                  mergedGeoms.push(combined);
                }
              });
              if (mergedGeoms.length === 0) return { features: [], note: "waterways carried no valid polyline geometry" };
              await Promise.all(mergedGeoms.map(async geom => {
                try {
                  const q = layer.createQuery();
                  q.geometry = geom;
                  q.spatialRelationship = "intersects";
                  q.outFields = outFields;
                  q.returnGeometry = true;
                  q.num = 500;
                  const res = await layer.queryFeatures(q);
                  (res.features || []).forEach(f => {
                    if (!f.layer) f.layer = layer;
                    const id = f.attributes?.[oidField] ?? f;
                    if (!foundMap.has(id)) foundMap.set(id, f);
                  });
                } catch (err) {
                  notes.push(`intersect query failed (${err?.message || err})`);
                  console.warn("[Irrigation Polys] intersect query failed:", err);
                }
              }));
              if (foundMap.size > 0) notes.push(`matched ${foundMap.size} polygon(s) along linked stream/ditch`);
              else if (notes.length === 0) notes.push("no irrigation polygons intersected by linked stream or ditch");
              return { features: Array.from(foundMap.values()), note: notes.join("; ") };
            };

            const highlightChain = async nextChain => {
              clearGraphics();
              if (!jimuMapView?.view) return;
              const graphics = [];
              const geoms = [];
              const makeGraphic = (feat, sym) => {
                const clone = typeof feat.clone === "function"
                  ? feat.clone()
                  : { geometry: feat.geometry, attributes: feat.attributes ? Object.assign({}, feat.attributes) : {} };
                clone.symbol = sym;
                return clone;
              };

              if (nextChain.irrigationPolyFeatures.length > 0) {
                const sym = { type: "simple-fill", color: [230, 168, 0, 0.32], style: "solid", outline: { type: "simple-line", color: [210, 140, 0, 1], width: 2.5 } };
                nextChain.irrigationPolyFeatures.forEach(f => { if (f.geometry) { graphics.push(makeGraphic(f, sym)); geoms.push(f.geometry); } });
              }
              if (nextChain.pouFeatures.length > 0) {
                const sym = { type: "simple-fill", color: [56, 168, 0, 0.35], style: "solid", outline: { type: "simple-line", color: [56, 168, 0, 1], width: 2.5 } };
                nextChain.pouFeatures.forEach(f => { if (f.geometry) { graphics.push(makeGraphic(f, sym)); geoms.push(f.geometry); } });
              }
              if (nextChain.streamFeatures.length > 0) {
                const sym = { type: "simple-line", color: [0, 195, 255, 1], width: 4.5, style: "solid" };
                nextChain.streamFeatures.forEach(f => { if (f.geometry) { graphics.push(makeGraphic(f, sym)); geoms.push(f.geometry); } });
              }
              if (nextChain.ditchFeatures.length > 0) {
                const sym = { type: "simple-line", color: [0, 255, 200, 1], width: 4, style: "dash" };
                nextChain.ditchFeatures.forEach(f => { if (f.geometry) { graphics.push(makeGraphic(f, sym)); geoms.push(f.geometry); } });
              }
              if (nextChain.podFeatures.length > 0) {
                const sym = { type: "simple-marker", style: "circle", color: [255, 140, 0, 1], size: 15, outline: { type: "simple-line", color: [255, 255, 255, 1], width: 2.5 } };
                nextChain.podFeatures.forEach(f => { if (f.geometry) { graphics.push(makeGraphic(f, sym)); geoms.push(f.geometry); } });
              }

              if (graphics.length > 0 && jimuMapView.view.graphics) {
                try {
                  jimuMapView.view.graphics.addMany(graphics);
                  graphicsRef.current = graphics;
                } catch (err) {
                  console.warn("View graphics highlight error:", err);
                }
              }
              try {
                const { podLayer, pouLayer, streamLayer, ditchLayer, irrigationPolyLayer } = discoverLayers();
                const pairs = [
                  [podLayer, nextChain.podFeatures],
                  [pouLayer, nextChain.pouFeatures],
                  [streamLayer, nextChain.streamFeatures],
                  [ditchLayer, nextChain.ditchFeatures],
                  [irrigationPolyLayer, nextChain.irrigationPolyFeatures]
                ];
                await Promise.all(pairs.map(async ([ly, feats]) => {
                  if (ly && feats.length > 0) {
                    const lv = await getLayerView(ly);
                    if (lv?.highlight) highlightsRef.current.push(lv.highlight(feats));
                  }
                }));
              } catch (err) {
                console.warn("Native highlight error:", err);
              }
              if (autoZoom && geoms.length > 0) {
                try { await jimuMapView.view.goTo(geoms, { duration: 800, padding: 50 }); } catch (_) {}
              }
            };

            // --- Single-Click Trace (Original Behavior Preserved) ---
            const runSingleTrace = async (kind, feat) => {
              resetLayerFilters();
              const { podLayer, pouLayer, streamLayer, ditchLayer, irrigationPolyLayer } = discoverLayers();
              const srcLayer = kind === "POD" ? podLayer : pouLayer;
              if (feat && !feat.layer && srcLayer) feat.layer = srcLayer;

              const oid = getOid(feat, srcLayer);
              const cacheKey = oid !== null ? `${kind}:${oid}` : null;
              if (cacheKey && traceCache.current.has(cacheKey)) {
                const cached = traceCache.current.get(cacheKey);
                const ch = cached.chain;
                setChain(ch);
                await Promise.all([
                  applyLayerFilter(podLayer, ch.podFeatures),
                  applyLayerFilter(pouLayer, ch.pouFeatures),
                  applyLayerFilter(streamLayer, ch.streamFeatures),
                  applyLayerFilter(ditchLayer, ch.ditchFeatures),
                  applyLayerFilter(irrigationPolyLayer, ch.irrigationPolyFeatures)
                ]);
                await highlightChain(ch);
                setDiagnostics([...cached.notes, "Served from session trace cache (0 network queries)"]);
                const summary = `${ch.podFeatures.length} POD, ${ch.pouFeatures.length} POU, ${ch.streamFeatures.length} stream, ${ch.ditchFeatures.length} ditch, ${ch.irrigationPolyFeatures.length} irrigation poly`;
                setStatusMsg(ch.streamFeatures.length === 0 || ch.pouFeatures.length === 0 || ch.podFeatures.length === 0
                  ? `Partial link - ${summary}. See Diagnostics below.`
                  : `Linked: ${summary}.`);
                return;
              }

              let podFeatures = [], pouFeatures = [], activePOD = null;
              const notes = [];
              notes.push(`Layers - POD: ${podLayer?.title || "NOT FOUND"} | POU: ${pouLayer?.title || "NOT FOUND"} | Stream: ${streamLayer?.title || "NOT FOUND"} | Ditch: ${ditchLayer?.title || "NOT FOUND"} | Irrigation Polys: ${irrigationPolyLayer?.title || "NOT FOUND"}`);
              await Promise.all([podLayer, pouLayer, streamLayer, ditchLayer, irrigationPolyLayer].map(safeLoad));

              if (kind === "POD") {
                activePOD = feat;
                podFeatures = [feat];
                const parcelVal = getAttr(feat, PARCEL_FIELDS);
                const wrVal = getAttr(feat, WR_ID_FIELDS);
                if (pouLayer) {
                  try {
                    const fldNames = (pouLayer.fields || []).map(f => f.name);
                    const clauses = [];
                    if (parcelVal) {
                      PARCEL_FIELDS.forEach(cand => {
                        const m = fldNames.find(n => n.toLowerCase() === cand.toLowerCase());
                        if (m) {
                          const esc = sqlEsc(parcelVal);
                          clauses.push(`${m} = '${esc}'`, `${m} LIKE '%${esc}%'`);
                        }
                      });
                    }
                    if (wrVal) {
                      WR_ID_FIELDS.forEach(cand => {
                        const m = fldNames.find(n => n.toLowerCase() === cand.toLowerCase());
                        if (m) clauses.push(`${m} = '${sqlEsc(wrVal)}'`);
                      });
                    }
                    if (clauses.length > 0) {
                      const q = pouLayer.createQuery();
                      q.where = clauses.join(" OR ");
                      q.outFields = buildOutFields(pouLayer, [PARCEL_FIELDS, WR_ID_FIELDS]);
                      q.returnGeometry = true;
                      pouFeatures = (await pouLayer.queryFeatures(q)).features || [];
                      pouFeatures.forEach(f => { if (!f.layer) f.layer = pouLayer; });
                    }
                    if (pouFeatures.length === 0 && parcelVal) {
                      pouFeatures = await queryByNormalizedId(pouLayer, PARCEL_FIELDS, parcelVal);
                      if (pouFeatures.length > 0) notes.push("POU matched on normalized parcel ID");
                    }
                    if (pouFeatures.length === 0 && wrVal) {
                      pouFeatures = await queryByNormalizedId(pouLayer, WR_ID_FIELDS, wrVal);
                      if (pouFeatures.length > 0) notes.push("POU matched on water right ID");
                    }
                    if (pouFeatures.length === 0 && feat.geometry) {
                      pouFeatures = await querySpatialFallback(pouLayer, feat.geometry, 100);
                      if (pouFeatures.length > 0) notes.push(`POU matched spatially (${pouFeatures.length} within 100 m)`);
                    }
                    if (pouFeatures.length === 0) notes.push("No POU found by ID or location");
                  } catch (err) {
                    console.warn("[Step 1] Error linking to POU:", err);
                  }
                }
              } else {
                pouFeatures = [feat];
                const parcelVal = getAttr(feat, PARCEL_FIELDS);
                const wrVal = getAttr(feat, WR_ID_FIELDS);
                if (podLayer) {
                  try {
                    const fldNames = (podLayer.fields || []).map(f => f.name);
                    const clauses = [];
                    if (parcelVal) {
                      PARCEL_FIELDS.forEach(cand => {
                        const m = fldNames.find(n => n.toLowerCase() === cand.toLowerCase());
                        if (m) {
                          const esc = sqlEsc(parcelVal);
                          clauses.push(`${m} = '${esc}'`, `${m} LIKE '%${esc}%'`);
                        }
                      });
                    }
                    if (wrVal) {
                      WR_ID_FIELDS.forEach(cand => {
                        const m = fldNames.find(n => n.toLowerCase() === cand.toLowerCase());
                        if (m) clauses.push(`${m} = '${sqlEsc(wrVal)}'`);
                      });
                    }
                    if (clauses.length > 0) {
                      const q = podLayer.createQuery();
                      q.where = clauses.join(" OR ");
                      q.outFields = buildOutFields(podLayer, [PARCEL_FIELDS, WR_ID_FIELDS, STREAM_FIELDS, POD_DITCH_FIELDS]);
                      q.returnGeometry = true;
                      podFeatures = (await podLayer.queryFeatures(q)).features || [];
                      podFeatures.forEach(f => { if (!f.layer) f.layer = podLayer; });
                    }
                    if (podFeatures.length === 0 && parcelVal) {
                      podFeatures = await queryByNormalizedId(podLayer, PARCEL_FIELDS, parcelVal);
                      if (podFeatures.length > 0) notes.push("POD matched on normalized parcel ID");
                    }
                    if (podFeatures.length === 0 && wrVal) {
                      podFeatures = await queryByNormalizedId(podLayer, WR_ID_FIELDS, wrVal);
                      if (podFeatures.length > 0) notes.push("POD matched on water right ID");
                    }
                    if (podFeatures.length === 0 && feat.geometry) {
                      podFeatures = await querySpatialFallback(podLayer, feat.geometry, 250);
                      if (podFeatures.length > 0) notes.push(`POD matched spatially (${podFeatures.length} within 250 m)`);
                    }
                    if (podFeatures.length === 0) notes.push("No POD found by ID or location");
                  } catch (err) {
                    console.warn("[Step 1] Error linking to POD:", err);
                  }
                }
                activePOD = podFeatures[0] || null;
              }

              let streamFeatures = [], ditchFeatures = [];
              if (activePOD) {
                const podGeom = activePOD.geometry;
                const sBuf = props.config?.podToStreamBufferDistance || 35;
                const dBuf = props.config?.podToDitchBufferDistance || 35;
                const srcName = getAttr(activePOD, STREAM_FIELDS);
                const ditchCol = getAttr(activePOD, POD_DITCH_FIELDS);
                const ditchNames = splitDitchNames(ditchCol);
                const strippedDitches = ditchNames.map(stripDitchSuffix).filter(Boolean);
                if (ditchCol) notes.push(`POD ditch column: "${ditchCol}" -> ${ditchNames.length} name(s)`);
                const isConveyanceSrc = /\b(ditch|canal|lateral|flume|pipeline|feeder|slough)\b/i.test(srcName || "");
                const ditchStrategy = ditchNames.length > 0 || isConveyanceSrc ? "name-first" : "spatial-first";
                const [sRes, dRes] = await Promise.all([
                  queryWaterway(streamLayer, [[srcName]], STREAM_FIELDS, podGeom, sBuf, "Stream", "name-first"),
                  queryWaterway(ditchLayer, [ditchNames, strippedDitches, [srcName]], DITCH_LAYER_FIELDS, podGeom, dBuf, "Ditch", ditchStrategy)
                ]);
                streamFeatures = sRes.features;
                ditchFeatures = dRes.features;
                notes.push(`Stream: ${sRes.note}`);
                notes.push(`Ditch: ${dRes.note}`);
              } else {
                notes.push("No POD resolved, so streams and ditches were not searched");
              }

              let irrigationPolyFeatures = [];
              if (irrigationPolyLayer) {
                const irRes = await queryIrrigationPolys(irrigationPolyLayer, streamFeatures, ditchFeatures);
                irrigationPolyFeatures = irRes.features;
                notes.push(`Irrigation Polygons: ${irRes.note}`);
              } else {
                notes.push("Irrigation Polygons: layer not found in map");
              }

              const nextChain = {
                streamFeatures,
                podFeatures,
                activePOD,
                ditchFeatures,
                irrigationPolyFeatures,
                pouFeatures,
                activePOU: kind === "POU" ? feat : (pouFeatures[0] || null),
                selectionType: kind
              };

              if (cacheKey) {
                if (traceCache.current.size >= 50) {
                  const firstKey = traceCache.current.keys().next().value;
                  if (firstKey) traceCache.current.delete(firstKey);
                }
                traceCache.current.set(cacheKey, { chain: nextChain, notes: [...notes] });
              }

              setChain(nextChain);
              await Promise.all([
                applyLayerFilter(podLayer, podFeatures),
                applyLayerFilter(pouLayer, pouFeatures),
                applyLayerFilter(streamLayer, streamFeatures),
                applyLayerFilter(ditchLayer, ditchFeatures),
                applyLayerFilter(irrigationPolyLayer, irrigationPolyFeatures)
              ]);
              await highlightChain(nextChain);
              setDiagnostics(notes);
              const summary = `${podFeatures.length} POD, ${pouFeatures.length} POU, ${streamFeatures.length} stream, ${ditchFeatures.length} ditch, ${irrigationPolyFeatures.length} irrigation poly`;
              setStatusMsg(streamFeatures.length === 0 || pouFeatures.length === 0 || podFeatures.length === 0
                ? `Partial link - ${summary}. See Diagnostics below.`
                : `Linked: ${summary}.`);
            };

            // --- Batch Trace Across Multiple Water Rights / Owner ---
            const runBatchTrace = async () => {
              if (!jimuMapView?.view) {
                setStatusMsg("Map view is not ready yet.");
                return;
              }
              setLoading(true);
              setCopyMsg("");
              resetLayerFilters();
              clearGraphics();

              try {
                const { podLayer, pouLayer, streamLayer, ditchLayer, irrigationPolyLayer } = discoverLayers();
                await Promise.all([podLayer, pouLayer, streamLayer, ditchLayer, irrigationPolyLayer].map(safeLoad));
                const notes = [];
                notes.push(`Batch Layers - POD: ${podLayer?.title || "NOT FOUND"} | POU: ${pouLayer?.title || "NOT FOUND"} | Ditch: ${ditchLayer?.title || "NOT FOUND"} | Stream: ${streamLayer?.title || "NOT FOUND"} | Irrigation: ${irrigationPolyLayer?.title || "NOT FOUND"}`);

                if (!podLayer) {
                  setStatusMsg("POD layer not found in this map.");
                  setDiagnostics(notes);
                  return;
                }

                // 1. Query matching PODs
                let podFeatures = [];
                const podOutFields = buildOutFields(podLayer, [PARCEL_FIELDS, WR_ID_FIELDS, OWNER_FIELDS, STREAM_FIELDS, POD_DITCH_FIELDS]);

                if (batchMode === "owner") {
                  const term = (ownerInput || "").trim();
                  if (!term) { setStatusMsg("Enter an owner name to search."); return; }
                  setStatusMsg(`Searching PODs for owner "${term}"...`);
                  const ownerFlds = findAllFields(podLayer, OWNER_FIELDS);
                  if (ownerFlds.length === 0) {
                    notes.push(`No owner field found on POD layer (available: ${(podLayer.fields || []).map(f => f.name).slice(0, 12).join(", ")})`);
                    setStatusMsg("No owner field found on POD layer. Try Water Right IDs / CSV mode.");
                    setDiagnostics(notes);
                    return;
                  }
                  const where = ownerFlds.map(f => sqlLike(f.name, term)).join(" OR ");
                  notes.push(`POD Owner query: ${where}`);
                  const q = podLayer.createQuery();
                  q.where = where;
                  q.outFields = podOutFields;
                  q.returnGeometry = true;
                  q.num = 2000;
                  podFeatures = dedupeFeatures((await podLayer.queryFeatures(q)).features || [], podLayer);
                } else {
                  const tokens = parseIdInput(batchInput);
                  if (tokens.length === 0) {
                    setStatusMsg("Paste Water Right Numbers/IDs or load a CSV first.");
                    return;
                  }
                  setStatusMsg(`Searching PODs for ${tokens.length} water right(s)...`);
                  const wrFlds = findAllFields(podLayer, WR_ID_FIELDS);
                  if (wrFlds.length === 0) {
                    notes.push("No Water Right ID/Number field found on POD layer.");
                    setStatusMsg("No Water Right ID field found on POD layer.");
                    setDiagnostics(notes);
                    return;
                  }
                  const wrNumTokens = tokens.filter(tok => /[A-Za-z]/.test(tok));
                  const bareNumTokens = tokens.filter(tok => /^\d+$/.test(tok)).map(Number);
                  const isNumericField = fld => /int|double|single|float|oid|number/i.test(String(fld.type || ""));
                  const wrNumFlds = wrFlds.filter(f => !isNumericField(f) && /wr_?num|water_?right_?num|wrkey|wr_?key/i.test(f.name));
                  const exactStrFlds = wrNumFlds.length > 0 ? wrNumFlds : wrFlds.filter(f => !isNumericField(f));
                  const numIdFlds = wrFlds.filter(f => isNumericField(f) && !/wrgt_id_seq/i.test(f.name));

                  const allPods = [];
                  // 1a. Full Water Right Numbers (with basin prefix, e.g. "76G 32360 00") -> exact string match only!
                  if (wrNumTokens.length > 0 && exactStrFlds.length > 0) {
                    for (let idx = 0; idx < wrNumTokens.length; idx += 50) {
                      const chunk = wrNumTokens.slice(idx, idx + 50);
                      const list = chunk.map(s => `'${sqlEsc(s).toUpperCase()}'`).join(",");
                      const clauses = exactStrFlds.map(fld => `UPPER(${fld.name}) IN (${list})`);
                      const q = podLayer.createQuery();
                      q.where = clauses.join(" OR ");
                      q.outFields = podOutFields;
                      q.returnGeometry = true;
                      q.num = 2000;
                      const res = await podLayer.queryFeatures(q);
                      if (res.features?.length) allPods.push(...res.features);
                    }
                  }
                  // 1b. Bare numeric IDs (only if user entered numbers without a basin prefix)
                  if (bareNumTokens.length > 0) {
                    const targetNumFlds = numIdFlds.length > 0 ? numIdFlds : wrFlds.filter(isNumericField);
                    for (let idx = 0; idx < bareNumTokens.length; idx += 50) {
                      const chunk = bareNumTokens.slice(idx, idx + 50);
                      const clauses = [];
                      targetNumFlds.forEach(fld => clauses.push(`${fld.name} IN (${chunk.join(",")})`));
                      if (clauses.length === 0) {
                        const strList = chunk.map(n => `'${n}'`).join(",");
                        wrFlds.filter(f => !isNumericField(f)).forEach(fld => clauses.push(`UPPER(${fld.name}) IN (${strList})`));
                      }
                      if (clauses.length === 0) continue;
                      const q = podLayer.createQuery();
                      q.where = clauses.join(" OR ");
                      q.outFields = podOutFields;
                      q.returnGeometry = true;
                      q.num = 2000;
                      const res = await podLayer.queryFeatures(q);
                      if (res.features?.length) allPods.push(...res.features);
                    }
                  }
                  podFeatures = dedupeFeatures(allPods, podLayer);
                  notes.push(`POD batch query matched ${podFeatures.length} POD feature(s) across ${tokens.length} input ID(s) using fields: ${(wrNumTokens.length > 0 ? exactStrFlds : wrFlds).map(f => f.name).join(", ")}`);
                }

                if (podFeatures.length === 0) {
                  setChain({ streamFeatures: [], podFeatures: [], activePOD: null, ditchFeatures: [], irrigationPolyFeatures: [], pouFeatures: [], activePOU: null, selectionType: "BATCH" });
                  setDiagnostics(notes);
                  setStatusMsg("No matching PODs found. Check Diagnostics for queried fields.");
                  return;
                }

                // 2. Query linked POUs across all matched PODs
                let pouFeatures = [];
                if (includeLayers.pou && pouLayer) {
                  setStatusMsg(`Found ${podFeatures.length} POD(s). Linking POU parcels...`);
                  const splitMulti = raw => raw ? String(raw).split(/[,;|\r\n]+/).map(s => s.trim()).filter(Boolean) : [];
                  const parcelSet = new Set();
                  const wrSet = new Set();
                  const podOidSet = new Set();

                  podFeatures.forEach(p => {
                    const oid = getOid(p, podLayer);
                    if (oid !== null) podOidSet.add(String(oid));
                    const attrs = p?.attributes || {};
                    for (const key of Object.keys(attrs)) {
                      const val = attrs[key];
                      if (val === null || val === undefined || String(val).trim() === "") continue;
                      const kl = key.toLowerCase();
                      if (PARCEL_FIELDS.some(f => f.toLowerCase() === kl)) {
                        splitMulti(val).forEach(item => parcelVariants(item).forEach(v => parcelSet.add(v)));
                      }
                      if (WR_ID_FIELDS.some(f => f.toLowerCase() === kl)) {
                        splitMulti(val).forEach(item => {
                          wrSet.add(item);
                          const num = extractNumericWrId(item);
                          if (num !== null) wrSet.add(String(num));
                        });
                      }
                    }
                  });
                  if (batchMode === "ids") {
                    parseIdInput(batchInput).forEach(tok => {
                      wrSet.add(tok);
                      const num = extractNumericWrId(tok);
                      if (num !== null) wrSet.add(String(num));
                    });
                  }

                  const pouParcelFlds = findAllFields(pouLayer, PARCEL_FIELDS);
                  const pouWrFlds = findAllFields(pouLayer, WR_ID_FIELDS);
                  const pouPodOidFlds = findAllFields(pouLayer, POD_OID_FIELDS);
                  const pouOutFields = buildOutFields(pouLayer, [PARCEL_FIELDS, WR_ID_FIELDS, POD_OID_FIELDS]);
                  const isNumFld = fld => /int|double|single|float|oid|number/i.test(String(fld.type || ""));
                  const collectedPous = [];

                  const runPouWhere = async where => {
                    try {
                      const q = pouLayer.createQuery();
                      q.where = where;
                      q.outFields = pouOutFields;
                      q.returnGeometry = true;
                      q.num = 2000;
                      const res = await pouLayer.queryFeatures(q);
                      if (res.features?.length) collectedPous.push(...res.features);
                    } catch (err) {
                      console.warn("[Batch POU query] failed:", where, err);
                    }
                  };

                  // 2a. Query POU by WR ID fields (exact IN)
                  const wrVals = Array.from(wrSet);
                  if (pouWrFlds.length > 0 && wrVals.length > 0) {
                    for (let idx = 0; idx < wrVals.length; idx += 50) {
                      const chunk = wrVals.slice(idx, idx + 50);
                      const numChunk = Array.from(new Set(chunk.map(extractNumericWrId).filter(v => v !== null)));
                      const clauses = [];
                      for (const fld of pouWrFlds) {
                        if (isNumFld(fld)) {
                          if (numChunk.length > 0) clauses.push(`${fld.name} IN (${numChunk.join(",")})`);
                        } else {
                          clauses.push(`UPPER(${fld.name}) IN (${chunk.map(v => `'${sqlEsc(v).toUpperCase()}'`).join(",")})`);
                        }
                      }
                      if (clauses.length > 0) await runPouWhere(clauses.join(" OR "));
                    }
                  }

                  // 2b. Query POU by Parcel ID / Geocode fields (exact IN)
                  const parcelVals = Array.from(parcelSet);
                  if (pouParcelFlds.length > 0 && parcelVals.length > 0) {
                    for (let idx = 0; idx < parcelVals.length; idx += 40) {
                      const chunk = parcelVals.slice(idx, idx + 40);
                      const clauses = [];
                      for (const fld of pouParcelFlds) {
                        if (!isNumFld(fld)) {
                          clauses.push(`UPPER(${fld.name}) IN (${chunk.map(v => `'${sqlEsc(v).toUpperCase()}'`).join(",")})`);
                        }
                      }
                      if (clauses.length > 0) await runPouWhere(clauses.join(" OR "));
                    }
                  }

                  // 2c. Query POU by POD_OBJECTIDS if available
                  const podOidVals = Array.from(podOidSet);
                  if (pouPodOidFlds.length > 0 && podOidVals.length > 0) {
                    for (let idx = 0; idx < podOidVals.length; idx += 25) {
                      const chunk = podOidVals.slice(idx, idx + 25);
                      const clauses = [];
                      for (const fld of pouPodOidFlds) {
                        if (isNumFld(fld)) {
                          clauses.push(`${fld.name} IN (${chunk.join(",")})`);
                        } else {
                          chunk.forEach(oid => clauses.push(`${fld.name} LIKE '%${sqlEsc(oid)}%'`));
                        }
                      }
                      if (clauses.length > 0) await runPouWhere(clauses.join(" OR "));
                    }
                  }

                  // 2d. Substring LIKE fallback for multi-value WR or Parcel fields if exact IN found nothing
                  if (collectedPous.length === 0) {
                    const strWrFlds = pouWrFlds.filter(f => !isNumFld(f));
                    if (strWrFlds.length > 0 && wrVals.length > 0) {
                      for (let idx = 0; idx < wrVals.length; idx += 15) {
                        const chunk = wrVals.slice(idx, idx + 15);
                        const clauses = [];
                        strWrFlds.forEach(fld => chunk.forEach(v => clauses.push(sqlLike(fld.name, v))));
                        if (clauses.length > 0) await runPouWhere(clauses.join(" OR "));
                      }
                    }
                    const strParcelFlds = pouParcelFlds.filter(f => !isNumFld(f));
                    if (collectedPous.length === 0 && strParcelFlds.length > 0 && parcelVals.length > 0) {
                      for (let idx = 0; idx < parcelVals.length; idx += 15) {
                        const chunk = parcelVals.slice(idx, idx + 15);
                        const clauses = [];
                        strParcelFlds.forEach(fld => chunk.forEach(v => clauses.push(sqlLike(fld.name, v))));
                        if (clauses.length > 0) await runPouWhere(clauses.join(" OR "));
                      }
                    }
                  }

                  // 2e. Spatial fallback (100 m around PODs) if ID matching still found 0
                  if (collectedPous.length === 0) {
                    const pts = podFeatures.map(f => f.geometry).filter(g => g && typeof g.x === "number" && typeof g.y === "number");
                    if (pts.length > 0) {
                      const mp = { type: "multipoint", points: pts.map(g => [g.x, g.y]), spatialReference: pts[0].spatialReference };
                      const spatialHits = await querySpatialFallback(pouLayer, mp, 100);
                      if (spatialHits.length > 0) {
                        collectedPous.push(...spatialHits);
                        notes.push(`POU spatial fallback matched ${spatialHits.length} parcel(s) within 100 m of PODs`);
                      }
                    }
                  }

                  pouFeatures = dedupeFeatures(collectedPous, pouLayer);
                  notes.push(`POU batch link: ${pouFeatures.length} unique parcel(s) | WR fields: [${pouWrFlds.map(f => f.name).join(", ") || "none"}] (${wrVals.length} vals) | Parcel fields: [${pouParcelFlds.map(f => f.name).join(", ") || "none"}] (${parcelVals.length} vals) | POD_OID fields: [${pouPodOidFlds.map(f => f.name).join(", ") || "none"}]`);
                  if (pouFeatures.length === 0) {
                    notes.push(`POU layer available fields: ${(pouLayer.fields || []).map(f => f.name).join(", ")}`);
                  }
                }

                // Helper: build combined POD multipoint geometry for 5km spatial scoping
                const podGeoms = podFeatures.map(f => f.geometry).filter(g => g && typeof g.x === "number" && typeof g.y === "number");
                const podMultiPoint = podGeoms.length > 0 ? {
                  type: "multipoint",
                  points: podGeoms.map(g => [g.x, g.y]),
                  spatialReference: podGeoms[0].spatialReference
                } : null;

                // 3. Query linked Ditches across all matched PODs
                let ditchFeatures = [];
                if (includeLayers.ditch && ditchLayer) {
                  setStatusMsg(`Found ${podFeatures.length} POD(s), ${pouFeatures.length} POU(s). Linking ditches...`);
                  const ditchNamesSet = new Set();
                  const rootNamesSet = new Set();
                  const srcNameSet = new Set();
                  const extractDitchRoots = name => {
                    const roots = new Set();
                    const clean = String(name || "").trim();
                    if (!clean) return [];
                    roots.add(clean);
                    // Strip trailing "NO. 1", "#1", "DITCH", "CANAL", etc.
                    const noNum = clean.replace(/\s*(NO\.?\s*\d+|#\s*\d+)\s*$/i, "").trim();
                    if (noNum.length > 1) roots.add(noNum);
                    const noSuffix = noNum.replace(/\s*\b(DITCHES|DITCH|CANAL|LATERAL|FLUME|PIPELINE)\b\s*$/i, "").trim();
                    if (noSuffix.length > 2) roots.add(noSuffix);
                    // Also hyphen <-> space variants (e.g. "FIFER-CUMMOCK" -> "FIFER CUMMOCK")
                    Array.from(roots).forEach(r => {
                      if (r.includes("-")) roots.add(r.replace(/-/g, " "));
                    });
                    return Array.from(roots).filter(r => r.length > 2);
                  };
                  podFeatures.forEach(p => {
                    const dc = getAttr(p, POD_DITCH_FIELDS);
                    splitDitchNames(dc).forEach(dn => {
                      ditchNamesSet.add(dn);
                      extractDitchRoots(dn).forEach(r => rootNamesSet.add(r));
                    });
                    const sn = getAttr(p, STREAM_FIELDS);
                    if (sn && /\b(ditch|canal|lateral|flume|pipeline|feeder|slough)\b/i.test(sn)) srcNameSet.add(sn);
                  });

                  // Query ALL root ditch names together within 10 km of PODs so one match doesn't short-circuit the others
                  const dBuf = props.config?.podToDitchBufferDistance || 35;
                  const ditchNameField = findField(ditchLayer, DITCH_LAYER_FIELDS);
                  const ditchOutFields = buildOutFields(ditchLayer, [DITCH_LAYER_FIELDS]);
                  const allRoots = Array.from(rootNamesSet);
                  const collectedDitches = [];

                  if (ditchNameField && allRoots.length > 0) {
                    try {
                      const q = ditchLayer.createQuery();
                      q.where = allRoots.map(nm => sqlLike(ditchNameField, nm)).join(" OR ");
                      if (podMultiPoint) {
                        q.geometry = podMultiPoint;
                        q.distance = 10000;
                        q.units = "meters";
                        q.spatialRelationship = "intersects";
                      }
                      q.outFields = ditchOutFields;
                      q.returnGeometry = true;
                      q.num = 500;
                      const res = await ditchLayer.queryFeatures(q);
                      if (res.features?.length) collectedDitches.push(...res.features);
                    } catch (err) {
                      console.warn("[Batch Ditch name+spatial query] failed, retrying name-only:", err);
                    }
                    // If spatial+name returned 0 (e.g., multipoint autocast issue), retry name-only
                    if (collectedDitches.length === 0) {
                      try {
                        const q = ditchLayer.createQuery();
                        q.where = allRoots.map(nm => sqlLike(ditchNameField, nm)).join(" OR ");
                        q.outFields = ditchOutFields;
                        q.returnGeometry = true;
                        q.num = 500;
                        const res = await ditchLayer.queryFeatures(q);
                        if (res.features?.length) collectedDitches.push(...res.features);
                      } catch (err) {
                        console.warn("[Batch Ditch name-only query] failed:", err);
                      }
                    }
                  }

                  // Spatial fallback only if name queries returned 0
                  if (collectedDitches.length === 0) {
                    const dRes = await queryWaterway(
                      ditchLayer,
                      [Array.from(ditchNamesSet), allRoots, Array.from(srcNameSet)],
                      DITCH_LAYER_FIELDS,
                      podMultiPoint,
                      dBuf,
                      "Ditch",
                      "spatial-first"
                    );
                    collectedDitches.push(...dRes.features);
                    notes.push(`Ditch batch fallback: ${dRes.note}`);
                  } else {
                    const matchedNames = Array.from(new Set(collectedDitches.map(f => getAttr(f, DITCH_LAYER_FIELDS) || "Unnamed")));
                    notes.push(`Ditch batch link: matched ${collectedDitches.length} feature(s) [${matchedNames.join(", ")}] from POD ditches [${Array.from(ditchNamesSet).join(", ")}]`);
                  }
                  ditchFeatures = dedupeFeatures(collectedDitches, ditchLayer);
                }

                // 4. Query linked Streams (optional)
                let streamFeatures = [];
                if (includeLayers.stream && streamLayer) {
                  setStatusMsg("Linking source streams...");
                  const srcNames = Array.from(new Set(podFeatures.map(p => getAttr(p, STREAM_FIELDS)).filter(Boolean)));
                  const sBuf = props.config?.podToStreamBufferDistance || 35;
                  const sRes = await queryWaterway(streamLayer, [srcNames], STREAM_FIELDS, podMultiPoint, sBuf, "Stream", "name-first");
                  streamFeatures = dedupeFeatures(sRes.features, streamLayer);
                  notes.push(`Stream batch link: ${sRes.note}`);
                }

                // 5. Query Irrigation Polygons (optional)
                let irrigationPolyFeatures = [];
                if (includeLayers.irrig && irrigationPolyLayer) {
                  setStatusMsg("Linking irrigation polygons...");
                  const irRes = await queryIrrigationPolys(irrigationPolyLayer, streamFeatures, ditchFeatures);
                  irrigationPolyFeatures = dedupeFeatures(irRes.features, irrigationPolyLayer);
                  notes.push(`Irrigation batch link: ${irRes.note}`);
                }

                const nextChain = {
                  streamFeatures,
                  podFeatures,
                  activePOD: podFeatures[0] || null,
                  ditchFeatures,
                  irrigationPolyFeatures,
                  pouFeatures,
                  activePOU: pouFeatures[0] || null,
                  selectionType: "BATCH"
                };

                setChain(nextChain);
                await Promise.all([
                  applyLayerFilter(podLayer, podFeatures),
                  includeLayers.pou ? applyLayerFilter(pouLayer, pouFeatures) : Promise.resolve(),
                  includeLayers.ditch ? applyLayerFilter(ditchLayer, ditchFeatures) : Promise.resolve(),
                  includeLayers.stream ? applyLayerFilter(streamLayer, streamFeatures) : Promise.resolve(),
                  includeLayers.irrig ? applyLayerFilter(irrigationPolyLayer, irrigationPolyFeatures) : Promise.resolve()
                ]);
                await highlightChain(nextChain);
                setDiagnostics(notes);
                setStatusMsg(`Batch linked: ${podFeatures.length} POD, ${pouFeatures.length} POU, ${ditchFeatures.length} ditch, ${streamFeatures.length} stream, ${irrigationPolyFeatures.length} irrig poly.`);
              } catch (err) {
                console.error("Batch trace error:", err);
                setStatusMsg(`Batch trace error: ${err?.message || err}`);
              } finally {
                setLoading(false);
              }
            };

            // --- Export Handlers ---
            const getExportTargets = () => {
              const { podLayer, pouLayer, streamLayer, ditchLayer, irrigationPolyLayer } = discoverLayers();
              return [
                { key: "pod", suffix: "PODs", label: "Points of Diversion", layer: podLayer, features: chain.podFeatures },
                { key: "pou", suffix: "POUs", label: "Places of Use", layer: pouLayer, features: chain.pouFeatures },
                { key: "ditch", suffix: "Ditches", label: "Irrigation Ditches", layer: ditchLayer, features: chain.ditchFeatures },
                { key: "stream", suffix: "Streams", label: "Source Streams", layer: streamLayer, features: chain.streamFeatures },
                { key: "irrig", suffix: "IrrigationPolys", label: "Irrigation Polygons", layer: irrigationPolyLayer, features: chain.irrigationPolyFeatures }
              ].filter(t => t.features && t.features.length > 0);
            };

            const handleExportFiles = async format => {
              const targets = getExportTargets();
              if (targets.length === 0) {
                setStatusMsg("Nothing to export yet — click a feature or run Batch Trace first.");
                return;
              }
              setExporting(true);
              const prefix = (exportPrefix || "WaterRights").trim().replace(/[^A-Za-z0-9_\-]/g, "_") || "WaterRights";
              try {
                let count = 0;
                for (const target of targets) {
                  setStatusMsg(`Exporting ${target.label} (${target.features.length})...`);
                  const fullFeats = await fetchFullFeaturesForExport(target.layer, target.features);
                  if (format === "geojson") {
                    const fc = featuresToGeoJson(fullFeats, `${prefix}_${target.suffix}`);
                    downloadBlob(`${prefix}_${target.suffix}.geojson`, JSON.stringify(fc, null, 2), "application/geo+json;charset=utf-8");
                  } else {
                    const csv = featuresToCsv(fullFeats);
                    downloadBlob(`${prefix}_${target.suffix}.csv`, csv, "text/csv;charset=utf-8");
                  }
                  count++;
                  await new Promise(res => setTimeout(res, 200));
                }
                setStatusMsg(`Exported ${count} ${format.toUpperCase()} file(s) with full attributes${format === "geojson" ? " (WGS84)" : ""}.`);
              } catch (err) {
                console.error("Export error:", err);
                setStatusMsg(`Export failed: ${err?.message || err}`);
              } finally {
                setExporting(false);
              }
            };

            const buildSqlSummaryText = () => {
              const targets = getExportTargets();
              if (targets.length === 0) return "";
              return targets.map(t => {
                const oidField = t.layer?.objectIdField || "OBJECTID";
                const oids = Array.from(new Set(t.features.map(f => getOid(f, t.layer)).filter(id => id !== null)));
                const title = t.layer?.title || t.label;
                return `-- ${title} (${oids.length} features)\n${oidField} IN (${oids.join(", ")})`;
              }).join("\n\n");
            };

            const handleCopySql = async () => {
              const sql = buildSqlSummaryText();
              if (!sql) return;
              try {
                await navigator.clipboard.writeText(sql);
                setCopyMsg("Copied SQL filters to clipboard!");
                setTimeout(() => setCopyMsg(""), 3000);
              } catch (_) {
                setCopyMsg("Copy blocked — expand SQL Filters below to copy manually.");
              }
            };

            const handleCsvUpload = evt => {
              const file = evt.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = e => {
                const text = String(e.target?.result || "");
                const parsed = extractIdsFromCsv(text);
                if (parsed.ids.length > 0) {
                  setBatchInput(parsed.ids.join("\n"));
                  setBatchMode("ids");
                  setCsvSummary(`Loaded ${parsed.ids.length} unique ID(s) from "${parsed.columnUsed}"${parsed.duplicatesRemoved > 0 ? ` (${parsed.duplicatesRemoved} duplicate skipped)` : ""}.`);
                } else {
                  setCsvSummary("Could not find any IDs in that CSV.");
                }
              };
              reader.readAsText(file);
              evt.target.value = "";
            };

            // Map click listener
            useEffect(() => {
              if (!jimuMapView?.view) return;
              const handle = jimuMapView.view.on("click", async evt => {
                try {
                  setLoading(true);
                  setStatusMsg("Identifying feature...");
                  const hit = (await jimuMapView.view.hitTest(evt)).results.filter(res => res.type === "graphic" && res.graphic?.layer);
                  if (!hit || hit.length === 0) { setLoading(false); return; }
                  const { podLayer, pouLayer } = discoverLayers();
                  let podGraphic = null, pouGraphic = null;
                  for (const h of hit) {
                    const g = h.graphic;
                    if (podLayer && (g.layer === podLayer || g.layer.id === podLayer.id || /points of diversion|diversion|pod/i.test(g.layer.title || ""))) {
                      podGraphic = g; break;
                    }
                    if (pouLayer && (g.layer === pouLayer || g.layer.id === pouLayer.id || /places of use|place of use|pou/i.test(g.layer.title || ""))) {
                      pouGraphic = g; break;
                    }
                  }
                  if (podGraphic) {
                    const full = await hydrateFeature(podLayer, podGraphic, "POD");
                    await runSingleTrace("POD", full);
                  } else if (pouGraphic) {
                    const full = await hydrateFeature(pouLayer, pouGraphic, "POU");
                    await runSingleTrace("POU", full);
                  } else {
                    setStatusMsg("Click on a Point of Diversion or Place of Use Parcel.");
                  }
                } catch (err) {
                  console.error("Click trace error:", err);
                  setStatusMsg("Error linking features.");
                } finally {
                  setLoading(false);
                }
              });
              return () => handle.remove();
            }, [jimuMapView, autoZoom]);

            const zoomAndPopup = feat => {
              if (!feat || !jimuMapView?.view) return;
              const id = feat.attributes?.OBJECTID ?? feat.attributes?.FID ?? feat.attributes?.fid ?? Math.random();
              setSelectedItemId(id);
              if (feat.geometry) jimuMapView.view.goTo(feat.geometry, { duration: 600, padding: 40 });
              const loc = feat.geometry?.type === "point" ? feat.geometry : (feat.geometry?.extent?.center || feat.geometry);
              jimuMapView.view.popup.open({ features: [feat], location: loc });
            };

            const zoomAll = geoms => {
              if (geoms && jimuMapView?.view) jimuMapView.view.goTo(geoms, { duration: 600, padding: 40 });
            };

            const totalTraced = chain.podFeatures.length + chain.pouFeatures.length + chain.ditchFeatures.length + chain.streamFeatures.length + chain.irrigationPolyFeatures.length;
            const sqlSummary = totalTraced > 0 ? buildSqlSummaryText() : "";

            return jsxRuntime.jsxs("div", {
              className: "widget-relate-hybrid-filter",
              style: { height: "100%", display: "flex", flexDirection: "column", backgroundColor: "#fff", fontSize: "12px" },
              children: [
                jsxRuntime.jsx(jimuArcgis.JimuMapViewComponent, {
                  useMapWidgetId: props.useMapWidgetIds?.[0],
                  onActiveViewChange: v => setJimuMapView(v)
                }),
                // Header
                jsxRuntime.jsxs("div", {
                  style: { padding: "10px 14px", borderBottom: "1px solid #e0e0e0", backgroundColor: "#f8f9fa" },
                  children: [
                    jsxRuntime.jsxs("div", {
                      style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2px" },
                      children: [
                        jsxRuntime.jsx("div", { style: { fontWeight: 600, fontSize: "13px", color: "#1a1a1a" }, children: "Water Rights Conveyance" }),
                        jsxRuntime.jsx("button", {
                          onClick: () => setBatchOpen(prev => !prev),
                          style: {
                            padding: "2px 8px",
                            fontSize: "11px",
                            backgroundColor: batchOpen ? "#0079c1" : "#e8f4fc",
                            color: batchOpen ? "#fff" : "#005a8e",
                            border: "1px solid #0079c1",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontWeight: 600
                          },
                          children: batchOpen ? "Hide Batch / Export" : "Batch Trace & Export"
                        })
                      ]
                    }),
                    jsxRuntime.jsx("div", { style: { fontSize: "11px", color: "#666", marginBottom: "6px" }, children: statusMsg }),
                    diagnostics.length > 0 && jsxRuntime.jsxs("details", {
                      style: { marginBottom: "6px" },
                      children: [
                        jsxRuntime.jsx("summary", { style: { fontSize: "10px", color: "#888", cursor: "pointer", outline: "none" }, children: "Diagnostics" }),
                        jsxRuntime.jsx("ul", {
                          style: { margin: "4px 0 0", paddingLeft: "16px", fontSize: "10px", color: "#666", lineHeight: 1.5 },
                          children: diagnostics.map((note, idx) => jsxRuntime.jsx("li", { children: note }, idx))
                        })
                      ]
                    }),
                    jsxRuntime.jsxs("div", {
                      style: { display: "flex", gap: "8px", alignItems: "center" },
                      children: [
                        jsxRuntime.jsx("button", {
                          onClick: () => {
                            clearGraphics();
                            resetLayerFilters();
                            traceCache.current.clear();
                            if (jimuMapView?.view?.popup) jimuMapView.view.popup.close();
                            setChain({ streamFeatures: [], podFeatures: [], activePOD: null, ditchFeatures: [], irrigationPolyFeatures: [], pouFeatures: [], activePOU: null, selectionType: null });
                            setSelectedItemId(null);
                            setDiagnostics([]);
                            setCopyMsg("");
                            setStatusMsg("Cleared. Full map restored.");
                          },
                          style: { padding: "4px 10px", fontSize: "11px", backgroundColor: "#fff", border: "1px solid #ccc", borderRadius: "4px", cursor: "pointer", fontWeight: 500 },
                          children: "Clear All (Show Full Map)"
                        }),
                        jsxRuntime.jsxs("label", {
                          style: { fontSize: "11px", display: "flex", alignItems: "center", gap: "4px", cursor: "pointer", marginLeft: "auto" },
                          children: [
                            jsxRuntime.jsx("input", { type: "checkbox", checked: autoZoom, onChange: e => setAutoZoom(e.target.checked) }),
                            "Auto-Zoom"
                          ]
                        })
                      ]
                    })
                  ]
                }),

                // Collapsible Batch Trace & Export Panel
                batchOpen && jsxRuntime.jsxs("div", {
                  style: { padding: "10px 14px", borderBottom: "1px solid #d0e3f0", backgroundColor: "#f3f9fd" },
                  children: [
                    jsxRuntime.jsxs("div", {
                      style: { display: "flex", gap: "4px", marginBottom: "8px" },
                      children: [
                        jsxRuntime.jsx("button", {
                          onClick: () => setBatchMode("ids"),
                          style: { flex: 1, padding: "4px", fontSize: "11px", fontWeight: batchMode === "ids" ? 600 : 400, backgroundColor: batchMode === "ids" ? "#0079c1" : "#fff", color: batchMode === "ids" ? "#fff" : "#333", border: "1px solid #b5d3e7", borderRadius: "4px", cursor: "pointer" },
                          children: "Water Right IDs / CSV"
                        }),
                        jsxRuntime.jsx("button", {
                          onClick: () => setBatchMode("owner"),
                          style: { flex: 1, padding: "4px", fontSize: "11px", fontWeight: batchMode === "owner" ? 600 : 400, backgroundColor: batchMode === "owner" ? "#0079c1" : "#fff", color: batchMode === "owner" ? "#fff" : "#333", border: "1px solid #b5d3e7", borderRadius: "4px", cursor: "pointer" },
                          children: "By Owner Name"
                        })
                      ]
                    }),

                    batchMode === "ids" ? jsxRuntime.jsxs("div", {
                      style: { marginBottom: "8px" },
                      children: [
                        jsxRuntime.jsxs("div", {
                          style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" },
                          children: [
                            jsxRuntime.jsx("span", { style: { fontSize: "11px", color: "#333", fontWeight: 500 }, children: "Water Right Numbers or IDs:" }),
                            jsxRuntime.jsx("button", {
                              onClick: () => fileInputRef.current && fileInputRef.current.click(),
                              style: { padding: "2px 7px", fontSize: "10px", backgroundColor: "#fff", color: "#005a8e", border: "1px solid #0079c1", borderRadius: "3px", cursor: "pointer", fontWeight: 600 },
                              children: "Load CSV..."
                            }),
                            jsxRuntime.jsx("input", { ref: fileInputRef, type: "file", accept: ".csv,text/csv", onChange: handleCsvUpload, style: { display: "none" } })
                          ]
                        }),
                        jsxRuntime.jsx("textarea", {
                          value: batchInput,
                          onChange: e => setBatchInput(e.target.value),
                          rows: 3,
                          placeholder: "Paste Water Right Numbers/IDs (one per line or comma-separated), or click Load CSV...",
                          style: { width: "100%", boxSizing: "border-box", fontSize: "11px", padding: "5px", border: "1px solid #ccc", borderRadius: "4px", fontFamily: "monospace", resize: "vertical" }
                        }),
                        csvSummary && jsxRuntime.jsx("div", { style: { fontSize: "10px", color: "#005a8e", marginTop: "2px" }, children: csvSummary })
                      ]
                    }) : jsxRuntime.jsxs("div", {
                      style: { marginBottom: "8px" },
                      children: [
                        jsxRuntime.jsx("div", { style: { fontSize: "11px", color: "#333", fontWeight: 500, marginBottom: "4px" }, children: "Owner contains:" }),
                        jsxRuntime.jsx("input", {
                          type: "text",
                          value: ownerInput,
                          onChange: e => setOwnerInput(e.target.value),
                          placeholder: "e.g. ARCO ENVIRONMENTAL REMEDIATION",
                          style: { width: "100%", boxSizing: "border-box", fontSize: "11px", padding: "5px", border: "1px solid #ccc", borderRadius: "4px" }
                        })
                      ]
                    }),

                    // Layer checkboxes
                    jsxRuntime.jsxs("div", {
                      style: { display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "8px", fontSize: "11px", color: "#333" },
                      children: [
                        jsxRuntime.jsxs("label", { style: { display: "flex", alignItems: "center", gap: "3px" }, children: [jsxRuntime.jsx("input", { type: "checkbox", checked: true, disabled: true }), "PODs"] }),
                        jsxRuntime.jsxs("label", { style: { display: "flex", alignItems: "center", gap: "3px", cursor: "pointer" }, children: [jsxRuntime.jsx("input", { type: "checkbox", checked: includeLayers.pou, onChange: e => setIncludeLayers(p => Object.assign({}, p, { pou: e.target.checked })) }), "POUs"] }),
                        jsxRuntime.jsxs("label", { style: { display: "flex", alignItems: "center", gap: "3px", cursor: "pointer" }, children: [jsxRuntime.jsx("input", { type: "checkbox", checked: includeLayers.ditch, onChange: e => setIncludeLayers(p => Object.assign({}, p, { ditch: e.target.checked })) }), "Ditches"] }),
                        jsxRuntime.jsxs("label", { style: { display: "flex", alignItems: "center", gap: "3px", cursor: "pointer" }, children: [jsxRuntime.jsx("input", { type: "checkbox", checked: includeLayers.stream, onChange: e => setIncludeLayers(p => Object.assign({}, p, { stream: e.target.checked })) }), "Streams"] }),
                        jsxRuntime.jsxs("label", { style: { display: "flex", alignItems: "center", gap: "3px", cursor: "pointer" }, children: [jsxRuntime.jsx("input", { type: "checkbox", checked: includeLayers.irrig, onChange: e => setIncludeLayers(p => Object.assign({}, p, { irrig: e.target.checked })) }), "Irrig Polys"] })
                      ]
                    }),

                    jsxRuntime.jsx("button", {
                      onClick: runBatchTrace,
                      disabled: loading,
                      style: { width: "100%", padding: "6px", fontSize: "12px", fontWeight: 600, backgroundColor: loading ? "#8bb8d6" : "#0079c1", color: "#fff", border: "none", borderRadius: "4px", cursor: loading ? "wait" : "pointer", marginBottom: "8px" },
                      children: loading ? "Tracing..." : "Run Batch Trace on Map"
                    }),

                    // Export Controls
                    jsxRuntime.jsxs("div", {
                      style: { borderTop: "1px solid #d0e3f0", paddingTop: "8px" },
                      children: [
                        jsxRuntime.jsxs("div", {
                          style: { display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px" },
                          children: [
                            jsxRuntime.jsx("span", { style: { fontSize: "11px", color: "#333", fontWeight: 500 }, children: "File Prefix:" }),
                            jsxRuntime.jsx("input", {
                              type: "text",
                              value: exportPrefix,
                              onChange: e => setExportPrefix(e.target.value),
                              style: { flex: 1, fontSize: "11px", padding: "3px 6px", border: "1px solid #ccc", borderRadius: "3px" }
                            })
                          ]
                        }),
                        jsxRuntime.jsxs("div", {
                          style: { display: "flex", gap: "6px" },
                          children: [
                            jsxRuntime.jsx("button", {
                              onClick: () => handleExportFiles("geojson"),
                              disabled: exporting || totalTraced === 0,
                              style: { flex: 1, padding: "5px 6px", fontSize: "11px", fontWeight: 600, backgroundColor: totalTraced > 0 ? "#2b8000" : "#ccc", color: "#fff", border: "none", borderRadius: "4px", cursor: totalTraced > 0 ? "pointer" : "not-allowed" },
                              children: exporting ? "Exporting..." : "Export GeoJSON"
                            }),
                            jsxRuntime.jsx("button", {
                              onClick: () => handleExportFiles("csv"),
                              disabled: exporting || totalTraced === 0,
                              style: { flex: 1, padding: "5px 6px", fontSize: "11px", fontWeight: 600, backgroundColor: totalTraced > 0 ? "#4a5568" : "#ccc", color: "#fff", border: "none", borderRadius: "4px", cursor: totalTraced > 0 ? "pointer" : "not-allowed" },
                              children: "Export CSV"
                            }),
                            jsxRuntime.jsx("button", {
                              onClick: handleCopySql,
                              disabled: totalTraced === 0,
                              style: { flex: 1, padding: "5px 6px", fontSize: "11px", fontWeight: 600, backgroundColor: totalTraced > 0 ? "#fff" : "#eee", color: totalTraced > 0 ? "#005a8e" : "#999", border: "1px solid #0079c1", borderRadius: "4px", cursor: totalTraced > 0 ? "pointer" : "not-allowed" },
                              children: "Copy SQL"
                            })
                          ]
                        }),
                        copyMsg && jsxRuntime.jsx("div", { style: { fontSize: "10px", color: "#2b8000", marginTop: "4px", fontWeight: 500 }, children: copyMsg }),
                        sqlSummary && jsxRuntime.jsxs("details", {
                          style: { marginTop: "6px" },
                          children: [
                            jsxRuntime.jsx("summary", { style: { fontSize: "10px", color: "#005a8e", cursor: "pointer" }, children: "View Portal Layer SQL Filters" }),
                            jsxRuntime.jsx("pre", {
                              style: { margin: "4px 0 0", padding: "6px", backgroundColor: "#fff", border: "1px solid #ddd", borderRadius: "4px", fontSize: "10px", maxHeight: "120px", overflow: "auto", whiteSpace: "pre-wrap", wordBreak: "break-all" },
                              children: sqlSummary
                            })
                          ]
                        })
                      ]
                    })
                  ]
                }),

                // Conveyance Cards
                jsxRuntime.jsxs("div", {
                  style: { flex: 1, overflowY: "auto", padding: "10px 14px" },
                  children: [
                    jsxRuntime.jsxs("div", {
                      style: { marginBottom: "10px" },
                      children: [
                        // 1. Source Stream
                        jsxRuntime.jsxs("div", {
                          style: { border: "1px solid #00c3ff", borderLeft: "4px solid #00c3ff", borderRadius: "4px", padding: "8px 10px", marginBottom: "4px", backgroundColor: "#f0fbff" },
                          children: [
                            jsxRuntime.jsxs("div", {
                              style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2px" },
                              children: [
                                jsxRuntime.jsx("span", { style: { fontWeight: 600, fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.5px", color: "#007b9e" }, children: "1. Source Stream" }),
                                chain.streamFeatures.length > 0 && jsxRuntime.jsx("button", { onClick: () => zoomAndPopup(chain.streamFeatures[0]), style: { fontSize: "10px", padding: "1px 6px", backgroundColor: "#00c3ff", color: "#fff", border: "none", borderRadius: "2px", cursor: "pointer" }, children: "Zoom & Popup" })
                              ]
                            }),
                            jsxRuntime.jsx("div", { style: { fontSize: "12px", color: "#333" }, children: chain.streamFeatures.length > 0 ? `${getAttr(chain.streamFeatures[0], STREAM_FIELDS) || "Connected NHDFlowline"}${chain.streamFeatures.length > 1 ? ` (+${chain.streamFeatures.length - 1} more)` : ""}` : "No stream linked" })
                          ]
                        }),
                        jsxRuntime.jsx("div", { style: { textAlign: "center", color: "#bbb", fontSize: "10px", margin: "-2px 0 2px 0" }, children: "|" }),

                        // 2. POD
                        jsxRuntime.jsxs("div", {
                          style: { border: "1px solid #ff9600", borderLeft: "4px solid #ff9600", borderRadius: "4px", padding: "8px 10px", marginBottom: "4px", backgroundColor: "#fffaf0" },
                          children: [
                            jsxRuntime.jsxs("div", {
                              style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2px" },
                              children: [
                                jsxRuntime.jsx("span", { style: { fontWeight: 600, fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.5px", color: "#b36b00" }, children: "2. Point of Diversion (POD)" }),
                                chain.podFeatures.length > 1
                                  ? jsxRuntime.jsx("button", { onClick: () => zoomAll(chain.podFeatures.map(f => f.geometry)), style: { fontSize: "10px", padding: "1px 6px", backgroundColor: "#ff9600", color: "#fff", border: "none", borderRadius: "2px", cursor: "pointer" }, children: "Zoom All" })
                                  : (chain.activePOD && jsxRuntime.jsx("button", { onClick: () => zoomAndPopup(chain.activePOD), style: { fontSize: "10px", padding: "1px 6px", backgroundColor: "#ff9600", color: "#fff", border: "none", borderRadius: "2px", cursor: "pointer" }, children: "Zoom & Popup" }))
                              ]
                            }),
                            jsxRuntime.jsx("div", {
                              style: { fontSize: "12px", color: "#333" },
                              children: chain.podFeatures.length > 1
                                ? `Matched ${chain.podFeatures.length} POD(s)`
                                : (chain.activePOD ? `Water Right ID: ${getAttr(chain.activePOD, WR_ID_FIELDS) || "Selected POD"}` : "No POD selected")
                            }),
                            chain.activePOD && chain.podFeatures.length === 1 && jsxRuntime.jsxs("div", {
                              style: { fontSize: "11px", color: "#666", marginTop: "2px" },
                              children: ["Source: ", getAttr(chain.activePOD, ["source_name", "SOURCE_NAME"]) || "N/A", " | Parcel: ", getAttr(chain.activePOD, PARCEL_FIELDS) || "N/A"]
                            })
                          ]
                        }),
                        jsxRuntime.jsx("div", { style: { textAlign: "center", color: "#bbb", fontSize: "10px", margin: "-2px 0 2px 0" }, children: "|" }),

                        // 3. Irrigation Ditches
                        jsxRuntime.jsxs("div", {
                          style: { border: "1px solid #00ffc8", borderLeft: "4px solid #00b38c", borderRadius: "4px", padding: "8px 10px", marginBottom: "4px", backgroundColor: "#f0fffb" },
                          children: [
                            jsxRuntime.jsxs("div", {
                              style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2px" },
                              children: [
                                jsxRuntime.jsx("span", { style: { fontWeight: 600, fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.5px", color: "#008a6c" }, children: "3. Irrigation Ditches (WRS)" }),
                                chain.ditchFeatures.length > 0 && jsxRuntime.jsx("button", { onClick: () => chain.ditchFeatures.length > 1 ? zoomAll(chain.ditchFeatures.map(f => f.geometry)) : zoomAndPopup(chain.ditchFeatures[0]), style: { fontSize: "10px", padding: "1px 6px", backgroundColor: "#00b38c", color: "#fff", border: "none", borderRadius: "2px", cursor: "pointer" }, children: chain.ditchFeatures.length > 1 ? "Zoom All" : "Zoom & Popup" })
                              ]
                            }),
                            jsxRuntime.jsx("div", {
                              style: { fontSize: "12px", color: "#333" },
                              children: chain.ditchFeatures.length > 0
                                ? `${Array.from(new Set(chain.ditchFeatures.map(f => getAttr(f, DITCH_LAYER_FIELDS) || "Ditch"))).slice(0, 5).join(", ")} (${chain.ditchFeatures.length} feature${chain.ditchFeatures.length === 1 ? "" : "s"})`
                                : "No nearby ditches"
                            })
                          ]
                        }),
                        jsxRuntime.jsx("div", { style: { textAlign: "center", color: "#bbb", fontSize: "10px", margin: "-2px 0 2px 0" }, children: "|" }),

                        // 4. Irrigation Polygons
                        jsxRuntime.jsxs("div", {
                          style: { border: "1px solid #e6a800", borderLeft: "4px solid #d28c00", borderRadius: "4px", padding: "8px 10px", marginBottom: "4px", backgroundColor: "#fffdf2" },
                          children: [
                            jsxRuntime.jsxs("div", {
                              style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2px" },
                              children: [
                                jsxRuntime.jsx("span", { style: { fontWeight: 600, fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.5px", color: "#9e6800" }, children: "4. Irrigation Polygons" }),
                                chain.irrigationPolyFeatures.length > 0 && jsxRuntime.jsxs("div", {
                                  style: { display: "flex", gap: "4px" },
                                  children: [
                                    jsxRuntime.jsx("button", { onClick: () => zoomAndPopup(chain.irrigationPolyFeatures[0]), style: { fontSize: "10px", padding: "1px 6px", backgroundColor: "#d28c00", color: "#fff", border: "none", borderRadius: "2px", cursor: "pointer" }, children: "Zoom & Popup" }),
                                    chain.irrigationPolyFeatures.length > 1 && jsxRuntime.jsx("button", { onClick: () => zoomAll(chain.irrigationPolyFeatures.map(f => f.geometry)), style: { fontSize: "10px", padding: "1px 6px", backgroundColor: "#9e6800", color: "#fff", border: "none", borderRadius: "2px", cursor: "pointer" }, children: "Zoom All" })
                                  ]
                                })
                              ]
                            }),
                            jsxRuntime.jsx("div", { style: { fontSize: "12px", color: "#333" }, children: chain.irrigationPolyFeatures.length > 0 ? `Matched ${chain.irrigationPolyFeatures.length} Irrigation Polygon(s) along stream/ditch` : "No irrigation polygons intersected by stream/ditch" })
                          ]
                        }),
                        jsxRuntime.jsx("div", { style: { textAlign: "center", color: "#bbb", fontSize: "10px", margin: "-2px 0 2px 0" }, children: "|" }),

                        // 5. Place of Use Parcels
                        jsxRuntime.jsxs("div", {
                          style: { border: "1px solid #38a800", borderLeft: "4px solid #38a800", borderRadius: "4px", padding: "8px 10px", marginBottom: "4px", backgroundColor: "#f4faf0" },
                          children: [
                            jsxRuntime.jsxs("div", {
                              style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2px" },
                              children: [
                                jsxRuntime.jsx("span", { style: { fontWeight: 600, fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.5px", color: "#2b8000" }, children: "5. Place of Use Parcels" }),
                                chain.pouFeatures.length > 0 && jsxRuntime.jsx("button", { onClick: () => zoomAll(chain.pouFeatures.map(f => f.geometry)), style: { fontSize: "10px", padding: "1px 6px", backgroundColor: "#38a800", color: "#fff", border: "none", borderRadius: "2px", cursor: "pointer" }, children: "Zoom All" })
                              ]
                            }),
                            jsxRuntime.jsx("div", {
                              style: { fontSize: "12px", color: "#333" },
                              children: chain.pouFeatures.length > 0
                                ? `Matched ${chain.pouFeatures.length} Parcel(s) [Parcel ID: ${getAttr(chain.pouFeatures[0], PARCEL_FIELDS) || "N/A"}]`
                                : "No matching POU parcels"
                            })
                          ]
                        })
                      ]
                    }),

                    // Linked Lists
                    (chain.selectionType === "POD" || chain.selectionType === "BATCH") && chain.pouFeatures.length > 0 && jsxRuntime.jsxs("div", {
                      style: { marginTop: "12px", borderTop: "1px solid #e0e0e0", paddingTop: "10px" },
                      children: [
                        jsxRuntime.jsxs("div", { style: { fontWeight: 600, color: "#333", marginBottom: "6px" }, children: ["Linked Parcels (", chain.pouFeatures.length, "):"] }),
                        jsxRuntime.jsx("div", {
                          style: { display: "flex", flexDirection: "column", gap: "6px" },
                          children: chain.pouFeatures.slice(0, 100).map((feat, idx) => {
                            const id = feat.attributes?.OBJECTID ?? feat.attributes?.FID ?? idx;
                            const isSel = selectedItemId === id;
                            return jsxRuntime.jsxs("div", {
                              onClick: () => zoomAndPopup(feat),
                              style: { border: isSel ? "2px solid #38a800" : "1px solid #ddd", borderRadius: "4px", padding: "8px 10px", backgroundColor: isSel ? "#f4faf0" : "#fff", cursor: "pointer" },
                              children: [
                                jsxRuntime.jsxs("div", {
                                  style: { display: "flex", justifyContent: "space-between", alignItems: "center" },
                                  children: [
                                    jsxRuntime.jsxs("span", { style: { fontWeight: 600, color: "#2b8000" }, children: ["Parcel #", idx + 1] }),
                                    jsxRuntime.jsx("span", { style: { fontSize: "10px", color: "#007b9e" }, children: "Click for Popup" })
                                  ]
                                }),
                                jsxRuntime.jsxs("div", { style: { fontSize: "11px", color: "#444", marginTop: "2px" }, children: ["Parcel ID: ", getAttr(feat, PARCEL_FIELDS) || "N/A"] })
                              ]
                            }, idx);
                          })
                        })
                      ]
                    }),

                    (chain.selectionType === "POU" || chain.selectionType === "BATCH") && chain.podFeatures.length > 0 && jsxRuntime.jsxs("div", {
                      style: { marginTop: "12px", borderTop: "1px solid #e0e0e0", paddingTop: "10px" },
                      children: [
                        jsxRuntime.jsxs("div", { style: { fontWeight: 600, color: "#333", marginBottom: "6px" }, children: ["Linked Points of Diversion (", chain.podFeatures.length, "):"] }),
                        jsxRuntime.jsx("div", {
                          style: { display: "flex", flexDirection: "column", gap: "6px" },
                          children: chain.podFeatures.slice(0, 100).map((feat, idx) => {
                            const id = feat.attributes?.OBJECTID ?? feat.attributes?.FID ?? idx;
                            const isSel = selectedItemId === id;
                            return jsxRuntime.jsxs("div", {
                              onClick: () => zoomAndPopup(feat),
                              style: { border: isSel ? "2px solid #ff9600" : "1px solid #ddd", borderRadius: "4px", padding: "8px 10px", backgroundColor: isSel ? "#fffaf0" : "#fff", cursor: "pointer" },
                              children: [
                                jsxRuntime.jsxs("div", {
                                  style: { display: "flex", justifyContent: "space-between", alignItems: "center" },
                                  children: [
                                    jsxRuntime.jsxs("span", { style: { fontWeight: 600, color: "#b36b00" }, children: ["POD #", idx + 1] }),
                                    jsxRuntime.jsx("span", { style: { fontSize: "10px", color: "#007b9e" }, children: "Click for Popup" })
                                  ]
                                }),
                                jsxRuntime.jsxs("div", { style: { fontSize: "11px", color: "#444", marginTop: "2px" }, children: ["Water Right: ", getAttr(feat, WR_ID_FIELDS) || "N/A", " | Source: ", getAttr(feat, STREAM_FIELDS) || "N/A"] })
                              ]
                            }, idx);
                          })
                        })
                      ]
                    }),

                    chain.irrigationPolyFeatures.length > 0 && jsxRuntime.jsxs("div", {
                      style: { marginTop: "12px", borderTop: "1px solid #e0e0e0", paddingTop: "10px" },
                      children: [
                        jsxRuntime.jsxs("div", { style: { fontWeight: 600, color: "#333", marginBottom: "6px" }, children: ["Linked Irrigation Polygons (", chain.irrigationPolyFeatures.length, "):"] }),
                        jsxRuntime.jsx("div", {
                          style: { display: "flex", flexDirection: "column", gap: "6px" },
                          children: chain.irrigationPolyFeatures.slice(0, 100).map((feat, idx) => {
                            const id = feat.attributes?.OBJECTID ?? feat.attributes?.FID ?? `irrig_${idx}`;
                            const isSel = selectedItemId === id;
                            const label = getAttr(feat, IRRIG_LABEL_FIELDS) || `OBJECTID ${feat.attributes?.OBJECTID ?? idx + 1}`;
                            return jsxRuntime.jsxs("div", {
                              onClick: () => zoomAndPopup(feat),
                              style: { border: isSel ? "2px solid #d28c00" : "1px solid #ddd", borderRadius: "4px", padding: "8px 10px", backgroundColor: isSel ? "#fffdf2" : "#fff", cursor: "pointer" },
                              children: [
                                jsxRuntime.jsxs("div", {
                                  style: { display: "flex", justifyContent: "space-between", alignItems: "center" },
                                  children: [
                                    jsxRuntime.jsxs("span", { style: { fontWeight: 600, color: "#9e6800" }, children: ["Irrigation Polygon #", idx + 1] }),
                                    jsxRuntime.jsx("span", { style: { fontSize: "10px", color: "#007b9e" }, children: "Click for Popup" })
                                  ]
                                }),
                                jsxRuntime.jsx("div", { style: { fontSize: "11px", color: "#444", marginTop: "2px" }, children: label })
                              ]
                            }, idx);
                          })
                        })
                      ]
                    })
                  ]
                })
              ]
            });
          }

          function setPublicPath(e) { n.p = e; }
        })();

        return l;
      })());
    }
  };
});
