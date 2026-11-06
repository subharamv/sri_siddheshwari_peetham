import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Route as RouteIcon, Plane, TrainFront, Bus, XCircle, Search, Loader2, LocateFixed, MapPinPlus } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './VirtualTourMap.css';

import logoImage from '../assets/shared/logo1.webp';
import courtallamTempleImg from '../assets/shared/courtallam-temple-gopuram-and-peetham-campus.webp';
import omkaraKshethramImg from '../assets/peetha-paalithas/omkara-kshethram.jpg';
import sriPratyangiraMandiramImg from '../assets/peetha-paalithas/sri-pratyangira-mandiram.jpg';
import santhoshimathaTempleImg from '../assets/peetha-paalithas/santhoshimatha-temple.jpg';
import sriVenkateswaraSwamyTempleImg from '../assets/peetha-paalithas/sri-venkateswara-swamy-temple.webp';
import sriLalithaKameswariTempleImg from '../assets/peetha-paalithas/sri-lalitha-kameswari-temple.jpg';
import shankaracharyaDevalayamuImg from '../assets/peetha-paalithas/shankaracharya-devalayamu.jpg';
import sriSiddivinayakaSwamyTempleImg from '../assets/peetha-paalithas/sri-siddivinayaka-swamy-temple.jpg';
import nagaSaiBabaTempleImg from '../assets/peetha-paalithas/naga-sai-baba-temple.jpg';
import rajaRajeshwariAmmavariTempleImg from '../assets/peetha-paalithas/raja-rajeshwari-ammavari-temple.jpg';
import sriVighneswaraTempleImg from '../assets/peetha-paalithas/sri-vighneswara-temple.jpg';
import abhayaVenkateswaraSwamyTempleImg from '../assets/peetha-paalithas/abhaya-venkateswara-swamy-temple.jpg';
import sriGuruDattatreyaMatamImg from '../assets/peetha-paalithas/sri-guru-dattatreya-matam.jpg';
import sriLalithaPeethamImg from '../assets/peetha-paalithas/sri-lalitha-peetham.jpg';
import sriSiddheswariPeethamVijayawadaImg from '../assets/peetha-paalithas/sri-siddheswari-peetham-vijayawada.webp';
import lalithaPeethamSriDattatreyaAshramImg from '../assets/peetha-paalithas/lalitha-peetham-sri-dattatreya-ashram.webp';
import shriShiridiSaiBabaMandirLawerpetImg from '../assets/peetha-paalithas/shri-shiridi-sai-baba-mandir-lawerpet.jpg';
import sriGiriVenkateswaraSwamyTempleImg from '../assets/peetha-paalithas/sri-giri-venkateswara-swamy-temple.jpg';
import brundavanaKshetramImg from '../assets/peetha-paalithas/brundavana-kshetram.webp';
import swayamSiddhaKaaliPeethamImg from '../assets/peetha-paalithas/swayam-siddha-kaali-peetham.webp';

export interface PeethamLocation {
  id: string;
  name: string;
  role: string;
  lat: number;
  lng: number;
  mapsUrl: string;
  type: 'peetham' | 'temple';
  /** Reuses the photos curated on the Peetha Paalithas page — shown above the name in the pin's popup. */
  image?: string;
  /** Optional walkthrough of the site — adds a "View Live 3D" action next to Get Directions. */
  tourUrl?: string;
}

const PEETHAM_LOCATIONS: PeethamLocation[] = [
  {
    id: 'main',
    name: 'Sri Siddheswari Peetham',
    role: 'Main Peetham · Courtallam',
    lat: 8.9364805,
    lng: 77.2701566,
    mapsUrl: 'https://maps.google.com/?q=8.9364805,77.2701566',
    type: 'peetham',
    image: courtallamTempleImg,
  },
  {
    id: 'lalitha',
    name: 'Sri Lalitha Peetham',
    role: 'Under Sri Siddheswari Peetham · Visakhapatnam',
    lat: 17.7307562,
    lng: 83.3021213,
    mapsUrl: 'https://maps.app.goo.gl/RLZ2GUezPLx1ccXb7',
    type: 'peetham',
    image: sriLalithaPeethamImg,
    tourUrl: 'https://azbsasreelalithapeetham.z7.web.core.windows.net/lalitha_peetham/offline.html?m=2083787190427193344#/',
  },
  {
    id: 'omkara-kshetram',
    name: 'Omkara Kshetram',
    role: 'Brodipet, Guntur, Andhra Pradesh',
    lat: 16.3020392,
    lng: 80.4322706,
    mapsUrl: 'https://maps.app.goo.gl/PC4rzFL6zX2TK6Wi7',
    type: 'temple',
    image: omkaraKshethramImg,
  },
  {
    id: 'santoshi-matha-temple',
    name: 'Santoshi Matha Temple',
    role: 'Syamala Nagar, Guntur, Andhra Pradesh',
    lat: 16.3070812,
    lng: 80.4104266,
    mapsUrl: 'https://maps.app.goo.gl/qnhpnQERpLhAJgBH7',
    type: 'temple',
    image: santhoshimathaTempleImg,
  },
  {
    id: 'brundavana-kshetram',
    name: 'Brundavana Kshetram',
    role: 'Srinagar Colony, Guntur, Andhra Pradesh',
    lat: 16.3056705,
    lng: 80.4444517,
    mapsUrl: 'https://maps.app.goo.gl/c7TbMqND3WwaUB7fA',
    type: 'temple',
    image: brundavanaKshetramImg,
  },
  {
    id: 'swayam-siddha-kaali-peetham',
    name: 'Swayam Siddha Kaali Peetham',
    role: 'Pattabhipuram, Guntur, Andhra Pradesh',
    lat: 16.3058905,
    lng: 80.4141132,
    mapsUrl: 'https://maps.app.goo.gl/qVbyyC2nnFGCtW3c6',
    type: 'temple',
    image: swayamSiddhaKaaliPeethamImg,
  },
  {
    id: 'pratyangira-devi-temple-kurtala-peetam',
    name: 'Pratyangira Devi Temple – Kurtala Peetam',
    role: 'Ramakrishnapuram, Kothapet, Hyderabad, Telangana',
    lat: 17.3700763,
    lng: 78.5502328,
    mapsUrl: 'https://maps.app.goo.gl/wJS9PvesqPs7Agdv5',
    type: 'temple',
    image: sriPratyangiraMandiramImg,
  },
  {
    id: 'sri-venkateswara-swami-temple-saroornagar',
    name: 'Sri Venkateswara Swami Temple',
    role: 'Saroornagar, Kothapet, Hyderabad, Telangana',
    lat: 17.355918,
    lng: 78.5370429,
    mapsUrl: 'https://maps.app.goo.gl/CRhciNrqLmBhVQcG6',
    type: 'temple',
    image: sriVenkateswaraSwamyTempleImg,
  },
  {
    id: 'sri-lalitha-kameswari-temple',
    name: 'Sri Lalitha Kameswari Temple',
    role: 'Kukatpally, Hyderabad, Telangana',
    lat: 17.4898147,
    lng: 78.4146893,
    mapsUrl: 'https://maps.app.goo.gl/AdoMZfMoErjnNvF76',
    type: 'temple',
    image: sriLalithaKameswariTempleImg,
  },
  {
    id: 'sri-siddivinayaka-swamy-temple',
    name: 'Sri Siddivinayaka Swamy Temple',
    role: 'Miyapur, Hyderabad, Telangana',
    lat: 17.491774,
    lng: 78.359737,
    mapsUrl: 'https://maps.app.goo.gl/FHKvLrdgSLC8RC34A',
    type: 'temple',
    image: sriSiddivinayakaSwamyTempleImg,
  },
  {
    id: 'shankaracharya-devalayamu',
    name: 'Shankaracharya Devalayamu',
    role: 'Janapriya Nagar, Hafeezpet, Hyderabad, Telangana',
    lat: 17.4914585,
    lng: 78.3598329,
    mapsUrl: 'https://maps.app.goo.gl/nAtz1Bs41sXBiFKP7',
    type: 'temple',
    image: shankaracharyaDevalayamuImg,
  },
  {
    id: 'naga-sai-baba-temple',
    name: 'Naga Sai Baba Temple',
    role: 'Vengalarao Nagar, Kavali, Andhra Pradesh',
    lat: 14.9082951,
    lng: 79.9784111,
    mapsUrl: 'https://maps.app.goo.gl/y1Nuu7cm5w9PGXCJ8',
    type: 'temple',
    image: nagaSaiBabaTempleImg,
  },
  {
    id: 'raja-rajeshwari-ammavari-temple',
    name: 'Raja Rajeshwari Ammavari Temple',
    role: 'Rotary Nagar, Khammam, Telangana',
    lat: 17.2457632,
    lng: 80.1718654,
    mapsUrl: 'https://maps.app.goo.gl/p4dA3Jgpuun2k5KB7',
    type: 'temple',
    image: rajaRajeshwariAmmavariTempleImg,
  },
  {
    id: 'sri-vijaya-ganapathi-temple',
    name: 'Sri Vijaya Ganapathi Temple',
    role: 'Gandhi Nagar, Khammam, Telangana',
    lat: 17.2443059,
    lng: 80.1379654,
    mapsUrl: 'https://maps.app.goo.gl/z428wapDTAW1bT6C9',
    type: 'temple',
    image: sriVighneswaraTempleImg,
  },
  {
    id: 'abhaya-venkateswara-swamy-temple',
    name: 'Abhaya Venkateswara Swamy Temple',
    role: 'Khanapuram Industrial Area, Khammam, Telangana',
    lat: 17.2645981,
    lng: 80.1598579,
    mapsUrl: 'https://maps.app.goo.gl/9GMfMfmaLgeh9M2V6',
    type: 'temple',
    image: abhayaVenkateswaraSwamyTempleImg,
  },
  {
    id: 'sri-guru-dattatreya-matam',
    name: 'Sri Guru Dattatreya Matam',
    role: 'Pappula Veedhi, Nellore, Andhra Pradesh',
    lat: 14.4634484,
    lng: 79.9925925,
    mapsUrl: 'https://maps.app.goo.gl/8qnF6xfRvjepRqxH9',
    type: 'temple',
    image: sriGuruDattatreyaMatamImg,
  },
  {
    id: 'shri-shiridi-sai-baba-temple-ongole',
    name: 'Shri Shiridi Sai Baba Temple',
    role: 'Lawyer Pet, Ongole, Andhra Pradesh',
    lat: 15.5053538,
    lng: 80.0381531,
    mapsUrl: 'https://maps.app.goo.gl/GCASQhQ8kM5PNGE28',
    type: 'temple',
    image: shriShiridiSaiBabaMandirLawerpetImg,
  },
  {
    id: 'srigiri-venkateswaraswamy-temple',
    name: 'Sri Giri Venkateswara Swamy Temple',
    role: 'Seetha Ram Puram, Ongole, Andhra Pradesh',
    lat: 15.5010557,
    lng: 80.0421294,
    mapsUrl: 'https://maps.app.goo.gl/kmEmQ4w9YcViNuZs6',
    type: 'temple',
    image: sriGiriVenkateswaraSwamyTempleImg,
  },
  {
    id: 'sri-siddeswari-peeta-maha-samsthanam',
    name: 'Sri Siddeswari Peeta Maha Samsthanam',
    role: 'Krishnalanka, Vijayawada, Andhra Pradesh',
    lat: 16.50466685954014,
    lng: 80.62057683519126,
    mapsUrl: 'https://maps.google.com/?q=16.50466685954014,80.62057683519126',
    type: 'temple',
    image: sriSiddheswariPeethamVijayawadaImg,
  },
  {
    id: 'shankara-matam-hanumanpet-vijayawada',
    name: 'Shankara Matam, Hanumanpet',
    role: 'Hanumanpet, Vijayawada, Andhra Pradesh',
    lat: 16.514639,
    lng: 80.621654,
    mapsUrl: 'https://maps.app.goo.gl/opKT2h1XPEEZ1UMY9',
    type: 'temple',
    image: lalithaPeethamSriDattatreyaAshramImg,
  },
];

// Every pin uses the Peetham logo. The main Peetham gets a glowing pulsing
// ring and starts in full color; every other pin starts greyscale and only
// turns to full color once the devotee taps it (marks it as "active").
const createLogoIcon = (size: number, isMain: boolean) => L.divIcon({
  className: `peetham-marker-badge${isMain ? ' peetham-marker-main' : ''}`,
  html: `${isMain ? '<span class="peetham-marker-ring"></span>' : ''}<img src="${logoImage}" class="peetham-marker-img" alt="" />`,
  iconSize: [size, size],
  iconAnchor: [size / 2, size],
  popupAnchor: [0, -size],
});

const mainPeethamIcon = createLogoIcon(52, true);
const otherLocationIcon = createLogoIcon(32, false);

// ── "How to Reach" routes — from nearby airports/stations/bus hubs to the main Peetham ──
type RouteCategory = 'air' | 'rail' | 'road';

interface RoutePoint {
  id: string;
  category: RouteCategory;
  name: string;
  approx: string;
  lat: number;
  lng: number;
}

const ROUTE_POINTS: RoutePoint[] = [
  { id: 'madurai-airport', category: 'air', name: 'Madurai Airport', approx: '~160 km', lat: 9.8345, lng: 78.0934 },
  { id: 'trivandrum-airport', category: 'air', name: 'Trivandrum International Airport', approx: '~110 km', lat: 8.4821, lng: 76.92 },
  { id: 'sengottai-station', category: 'rail', name: 'Sengottai Railway Station', approx: '~10 km', lat: 8.9752, lng: 77.2569 },
  { id: 'tenkasi-junction', category: 'rail', name: 'Tenkasi Junction', approx: '~6 km', lat: 8.9591, lng: 77.3157 },
  { id: 'tirunelveli-junction', category: 'rail', name: 'Tirunelveli Junction', approx: '~60 km', lat: 8.7132, lng: 77.7567 },
  { id: 'tenkasi-road', category: 'road', name: 'Tenkasi (Bus Stand)', approx: '~6 km', lat: 8.9591, lng: 77.3157 },
  { id: 'tirunelveli-road', category: 'road', name: 'Tirunelveli (Bus Stand)', approx: '~60 km', lat: 8.7132, lng: 77.7567 },
];

const ROUTE_CATEGORY_META: Record<RouteCategory, { label: string; icon: string; Icon: typeof Plane }> = {
  air: { label: 'By Air', icon: '✈️', Icon: Plane },
  rail: { label: 'By Rail', icon: '🚂', Icon: TrainFront },
  road: { label: 'By Road', icon: '🚌', Icon: Bus },
};

const routePointIcon = (category: RouteCategory) => L.divIcon({
  className: 'route-point-marker',
  html: `<span>${ROUTE_CATEGORY_META[category].icon}</span>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
  popupAnchor: [0, -18],
});

// "Your Location" — dropped after a devotee searches their starting city.
const myLocationIcon = L.divIcon({
  className: 'my-location-marker',
  html: '<span class="my-location-dot"></span><span class="my-location-ring"></span>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
  popupAnchor: [0, -12],
});

interface GeocodeResult {
  name: string;
  lat: number;
  lng: number;
}

// Straight-line ("as the crow flies") distance in kilometers.
const haversineKm = (lat1: number, lng1: number, lat2: number, lng2: number) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// Turns a lat/lng back into a readable place name via Nominatim's free reverse-geocoder.
const reverseGeocode = async (lat: number, lng: number): Promise<string> => {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
    const data: { display_name?: string } = await res.json();
    return data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  } catch {
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }
};

export interface VirtualTourMapProps {
  isOpen: boolean;
  onClose: () => void;
}

const VirtualTourMap = ({ isOpen, onClose }: VirtualTourMapProps) => {
  // Leaflet owns the DOM node it mounts into and throws "Map container is
  // already initialized" if it's asked to initialize twice on the same node.
  // react-leaflet's <MapContainer> has a long-standing bug where its ref
  // callback loses track of the map instance across React 18/19 Strict
  // Mode's dev-only mount→cleanup→remount cycle, re-triggering that error.
  // Driving Leaflet directly here — with our own ref-guarded create/cleanup
  // effect — sidesteps that entirely and behaves correctly under StrictMode.
  const [hasOpened, setHasOpened] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const myLocationMarkerRef = useRef<L.Marker | null>(null);
  const locations = useMemo(() => PEETHAM_LOCATIONS, []);
  const [routesOpen, setRoutesOpen] = useState(false);
  const [activeRouteId, setActiveRouteId] = useState<string | null>(null);
  const [myLocation, setMyLocation] = useState<GeocodeResult | null>(null);
  const [locationQuery, setLocationQuery] = useState('');
  const [locationResults, setLocationResults] = useState<GeocodeResult[]>([]);
  const [locationSearching, setLocationSearching] = useState(false);
  const searchRequestIdRef = useRef(0);
  const [pickOnMap, setPickOnMap] = useState(false);
  const pickOnMapRef = useRef(false);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    pickOnMapRef.current = pickOnMap;
    mapInstanceRef.current?.getContainer().classList.toggle('map-pick-cursor', pickOnMap);
  }, [pickOnMap]);

  const fitToIndiaRef = useRef<() => void>(() => {});

  const distanceToPeethamKm = useMemo(() => {
    if (!myLocation) return null;
    const main = locations.find(loc => loc.id === 'main');
    if (!main) return null;
    return haversineKm(myLocation.lat, myLocation.lng, main.lat, main.lng);
  }, [myLocation, locations]);

  // Debounced search against OpenStreetMap's free Nominatim geocoder — no API key needed.
  useEffect(() => {
    const query = locationQuery.trim();
    if (query.length < 3) {
      setLocationResults([]);
      setLocationSearching(false);
      return;
    }
    setLocationSearching(true);
    const requestId = ++searchRequestIdRef.current;
    const handle = window.setTimeout(async () => {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&countrycodes=in`);
        const data: Array<{ display_name: string; lat: string; lon: string }> = await res.json();
        if (searchRequestIdRef.current !== requestId) return;
        setLocationResults(data.map(d => ({ name: d.display_name, lat: parseFloat(d.lat), lng: parseFloat(d.lon) })));
      } catch {
        if (searchRequestIdRef.current === requestId) setLocationResults([]);
      } finally {
        if (searchRequestIdRef.current === requestId) setLocationSearching(false);
      }
    }, 450);
    return () => window.clearTimeout(handle);
  }, [locationQuery]);

  const selectMyLocation = useCallback((result: GeocodeResult) => {
    setMyLocation(result);
    setLocationQuery(result.name.split(',')[0]);
    setLocationResults([]);

    const map = mapInstanceRef.current;
    if (!map) return;

    myLocationMarkerRef.current?.remove();
    const marker = L.marker([result.lat, result.lng], { icon: myLocationIcon }).bindPopup(
      `<div style="font-family: Montserrat, sans-serif; min-width:150px">
        <p style="font-family:'Cormorant Garamond', serif; font-weight:700; font-size:13px; margin:0; color:#1c0b05">Your Location</p>
        <p style="font-size:11px; opacity:0.65; margin:4px 0 0">${result.name}</p>
      </div>`
    ).addTo(map);
    myLocationMarkerRef.current = marker;

    // Clear any route drawn under the old "point → Peetham" mode.
    routeLayerRef.current?.remove();
    routeLayerRef.current = null;
    setActiveRouteId(null);

    map.setView([result.lat, result.lng], 7);
  }, []);

  // Reverse-geocodes a point the devotee dropped by clicking the map.
  const pickLocationFromMap = useCallback(async (lat: number, lng: number) => {
    setPickOnMap(false);
    const name = await reverseGeocode(lat, lng);
    selectMyLocation({ name, lat, lng });
  }, [selectMyLocation]);

  const useCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const name = await reverseGeocode(latitude, longitude);
        selectMyLocation({ name, lat: latitude, lng: longitude });
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [selectMyLocation]);

  const clearMyLocation = useCallback(() => {
    myLocationMarkerRef.current?.remove();
    myLocationMarkerRef.current = null;
    routeLayerRef.current?.remove();
    routeLayerRef.current = null;
    setActiveRouteId(null);
    setMyLocation(null);
    setLocationQuery('');
    setLocationResults([]);
    setPickOnMap(false);
    fitToIndiaRef.current();
  }, []);

  const clearRoute = useCallback(() => {
    routeLayerRef.current?.remove();
    routeLayerRef.current = null;
    setActiveRouteId(null);
    const map = mapInstanceRef.current;
    if (myLocation && map) {
      map.setView([myLocation.lat, myLocation.lng], 7);
    } else {
      fitToIndiaRef.current();
    }
  }, [myLocation]);

  // With "my location" set, draws two dashed legs: my location → destination
  // point (e.g. an airport), then that point → the Peetham, so the full
  // journey is connected. Without a searched location, it's just point→Peetham.
  const showRoute = useCallback((point: RoutePoint) => {
    const map = mapInstanceRef.current;
    const mainPeetham = locations.find(loc => loc.id === 'main');
    if (!map || !mainPeetham) return;

    routeLayerRef.current?.remove();

    const pointLatLng: L.LatLngExpression = [point.lat, point.lng];
    const peethamLatLng: L.LatLngExpression = [mainPeetham.lat, mainPeetham.lng];

    const lineStyle = { color: '#A02D23', weight: 3, dashArray: '6 8', opacity: 0.85 };
    const layers: L.Layer[] = [];
    const boundsPoints: L.LatLngExpression[] = [pointLatLng, peethamLatLng];

    if (myLocation) {
      const originLatLng: L.LatLngExpression = [myLocation.lat, myLocation.lng];
      layers.push(L.polyline([originLatLng, pointLatLng], lineStyle));
      boundsPoints.push(originLatLng);
    }

    // Last-mile leg from the destination point into the Peetham itself.
    layers.push(L.polyline([pointLatLng, peethamLatLng], lineStyle));

    const popupNote = myLocation
      ? `${ROUTE_CATEGORY_META[point.category].label} · ${point.approx} from the Peetham`
      : `${ROUTE_CATEGORY_META[point.category].label} · ${point.approx} to the Peetham`;

    const pointMarker = L.marker(pointLatLng, { icon: routePointIcon(point.category) }).bindPopup(
      `<div style="font-family: Montserrat, sans-serif; min-width:170px">
        <p style="font-family:'Cormorant Garamond', serif; font-weight:700; font-size:14px; margin:0; color:#1c0b05">${point.name}</p>
        <p style="font-size:11px; opacity:0.65; margin:4px 0 0">${popupNote}</p>
      </div>`
    );
    layers.push(pointMarker);

    const group = L.layerGroup(layers).addTo(map);
    routeLayerRef.current = group;
    setActiveRouteId(point.id);
    setRoutesOpen(false);

    map.fitBounds(L.latLngBounds(boundsPoints), { padding: [70, 70], maxZoom: 11 });
    pointMarker.openPopup();
  }, [locations, myLocation]);

  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (isOpen && !prevIsOpen) {
    setPrevIsOpen(true);
    setHasOpened(true);
  }

  // Create the map exactly once, guarded against StrictMode's double effect
  // invocation by clearing mapInstanceRef in this same effect's cleanup.
  useEffect(() => {
    if (!hasOpened || !containerRef.current) return;

    const map = L.map(containerRef.current, { scrollWheelZoom: true, zoomControl: false }).setView([13, 80], 6);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    const bounds = L.latLngBounds(locations.map(loc => [loc.lat, loc.lng] as [number, number]));
    const fitToIndia = () => map.fitBounds(bounds, { padding: [50, 50], maxZoom: 8 });
    fitToIndia();
    fitToIndiaRef.current = fitToIndia;

    // Reset-view button, styled to match the zoom control and stacked above it.
    const ResetViewControl = L.Control.extend({
      options: { position: 'bottomleft' },
      onAdd() {
        const container = L.DomUtil.create('div', 'leaflet-bar leaflet-control leaflet-control-zoom leaflet-control-reset-view');
        const link = L.DomUtil.create('a', '', container);
        link.href = '#';
        link.title = 'Reset to India view';
        link.setAttribute('role', 'button');
        link.setAttribute('aria-label', 'Reset map to original view');
        link.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="pointer-events:none"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>';
        L.DomEvent.disableClickPropagation(container);
        L.DomEvent.on(link, 'click', (e) => {
          L.DomEvent.preventDefault(e);
          routeLayerRef.current?.remove();
          routeLayerRef.current = null;
          setActiveRouteId(null);
          fitToIndia();
        });
        return container;
      },
    });
    new ResetViewControl().addTo(map);
    L.control.zoom({ position: 'bottomleft' }).addTo(map);

    // "Select on map" — while active, tapping anywhere drops the "your location" pin there.
    map.on('click', (e: L.LeafletMouseEvent) => {
      if (!pickOnMapRef.current) return;
      pickLocationFromMap(e.latlng.lat, e.latlng.lng);
    });

    let activeMarker: L.Marker | null = null;

    locations.forEach(loc => {
      const isMain = loc.id === 'main';
      const marker = L.marker([loc.lat, loc.lng], { icon: isMain ? mainPeethamIcon : otherLocationIcon })
        .addTo(map)
        .bindPopup(
          `<div style="font-family: Montserrat, sans-serif; min-width:170px">
            ${loc.image ? `<img src="${loc.image}" alt="${loc.name}" style="display:block; width:100%; aspect-ratio:1/1; object-fit:cover; border-radius:10px; margin-bottom:8px;" />` : ''}
            <p style="font-family:'Cormorant Garamond', serif; font-weight:700; font-size:15px; margin:0; color:#1c0b05">${loc.name}</p>
            <p style="font-size:11px; opacity:0.65; margin:2px 0 8px">${loc.role}</p>
            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap">
              <a href="${loc.mapsUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-flex; align-items:center; gap:4px; font-size:11px; font-weight:600; color:#A02D23; text-decoration:none">Get Directions →</a>
              ${loc.tourUrl ? `<a href="${loc.tourUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-flex; align-items:center; gap:4px; font-size:11px; font-weight:600; color:#8A6A1F; text-decoration:none">View Live 3D →</a>` : ''}
            </div>
          </div>`
        );

      if (!isMain) {
        marker.on('click', () => {
          if (activeMarker && activeMarker !== marker) {
            activeMarker.getElement()?.classList.remove('peetham-marker--active');
          }
          marker.getElement()?.classList.add('peetham-marker--active');
          activeMarker = marker;
        });
      }
    });

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      routeLayerRef.current = null;
      myLocationMarkerRef.current = null;
    };
  }, [hasOpened, locations]);

  // Recalculate size once the panel becomes visible again (it may have been
  // laid out at 0×0 while hidden).
  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => mapInstanceRef.current?.invalidateSize(), 60);
    return () => clearTimeout(t);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!hasOpened) return null;

  return (
    <motion.div
      initial={false}
      animate={{ opacity: isOpen ? 1 : 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[300] flex items-center justify-center p-4"
      style={{
        background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)',
        visibility: isOpen ? 'visible' : 'hidden', pointerEvents: isOpen ? 'auto' : 'none',
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={false}
        animate={{ opacity: isOpen ? 1 : 0, scale: isOpen ? 1 : 0.96, y: isOpen ? 0 : 20 }}
        transition={{ type: 'spring', damping: 28, stiffness: 260 }}
        className="relative w-full max-w-3xl lg:max-w-6xl h-[92vh] lg:h-[88vh] overflow-hidden rounded-3xl flex flex-col"
        style={{
          background: 'linear-gradient(175deg, #0f0603 0%, #1c0b05 40%, #2d1209 100%)',
          border: '1px solid rgba(212,175,55,0.2)',
          boxShadow: '0 40px 80px rgba(0,0,0,0.65)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Map — fills the whole panel; header floats on top of it */}
        <div className="flex-1 relative">
          <div ref={containerRef} style={{ width: '100%', height: '100%', background: '#0f0603' }} />

          {myLocation && distanceToPeethamKm !== null && (
            <div
              className="absolute bottom-4 right-4 z-[500] pointer-events-none px-4 py-2.5 rounded-2xl flex items-center gap-2"
              style={{ background: 'rgba(15,6,3,0.88)', border: '1px solid rgba(212,175,55,0.3)', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}
            >
              <LocateFixed size={13} className="text-spiritual-gold flex-shrink-0" />
              <p className="font-ui text-[10px] tracking-widest uppercase text-warm-cream/85">
                ≈ {Math.round(distanceToPeethamKm)} km to the Peetham
              </p>
            </div>
          )}

          <div
            className="absolute top-0 left-0 right-0 z-[500] flex items-center justify-between px-5 pt-5 pb-10 pointer-events-none"
            style={{ background: 'linear-gradient(180deg, rgba(8,3,1,0.96) 0%, rgba(8,3,1,0.75) 45%, rgba(8,3,1,0.25) 80%, transparent 100%)' }}
          >
            <div>
              <p className="font-ui text-[8px] tracking-[0.3em] uppercase text-spiritual-gold/50 mb-0.5">Sri Siddheswari Peetham</p>
              <h2 className="font-serif text-warm-cream text-lg leading-tight">Our Peethams &amp; Affiliated Temples</h2>
            </div>

            <div className="pointer-events-auto flex items-center gap-2 relative">
              {activeRouteId && (
                <button
                  onClick={clearRoute}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-full text-warm-cream/70 hover:text-warm-cream transition-colors"
                  style={{ border: '1px solid rgba(212,175,55,0.2)', background: 'rgba(212,175,55,0.08)' }}
                >
                  <XCircle size={13} />
                  <span className="font-ui text-[10px] tracking-widest uppercase">Clear Route</span>
                </button>
              )}

              <button
                onClick={() => setRoutesOpen(v => !v)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-full transition-colors"
                style={
                  routesOpen
                    ? { border: '1px solid rgba(212,175,55,0.4)', background: 'rgba(160,45,35,0.25)', color: '#FDFBF7' }
                    : { border: '1px solid rgba(212,175,55,0.2)', background: 'rgba(212,175,55,0.08)', color: 'rgba(253,251,247,0.7)' }
                }
              >
                <RouteIcon size={13} />
                <span className="font-ui text-[10px] tracking-widest uppercase">Routes</span>
              </button>

              <AnimatePresence>
                {routesOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-72 rounded-2xl overflow-hidden shadow-2xl"
                    style={{ background: '#1a0a04', border: '1px solid rgba(212,175,55,0.25)' }}
                  >
                    <div className="px-4 py-3" style={{ borderBottom: '1px solid rgba(212,175,55,0.1)' }}>
                      <p className="font-serif text-warm-cream text-sm leading-tight">How to Reach Courtallam</p>
                      <p className="font-ui text-[9px] tracking-widest uppercase text-warm-cream/35 mt-0.5">Route to the main Peetham</p>
                    </div>

                    {/* Start Your Journey — search your location */}
                    <div className="px-4 py-3 relative" style={{ borderBottom: '1px solid rgba(212,175,55,0.1)' }}>
                      <p className="font-ui text-[9px] tracking-[0.2em] uppercase text-spiritual-gold/80 mb-2">Start Your Journey</p>
                      <div className="relative">
                        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-cream/30" />
                        <input
                          value={locationQuery}
                          onChange={e => setLocationQuery(e.target.value)}
                          placeholder="Search your city..."
                          className="w-full bg-white/5 border border-warm-cream/10 rounded-lg pl-8 pr-8 py-2 text-xs text-warm-cream placeholder-warm-cream/25 outline-none focus:border-spiritual-gold/40 transition-colors"
                        />
                        {locationSearching ? (
                          <Loader2 size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-warm-cream/30 animate-spin" />
                        ) : locationQuery ? (
                          <button
                            onClick={clearMyLocation}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-warm-cream/30 hover:text-warm-cream transition-colors"
                          >
                            <X size={13} />
                          </button>
                        ) : null}
                      </div>

                      <div className="flex items-center gap-3 mt-2">
                        <button
                          onClick={() => setPickOnMap(v => !v)}
                          className="flex items-center gap-1 text-[10px] font-ui tracking-wide transition-colors"
                          style={{ color: pickOnMap ? '#D4AF37' : 'rgba(253,251,247,0.4)' }}
                        >
                          <MapPinPlus size={11} />
                          {pickOnMap ? 'Tap the map to drop a pin…' : 'Select on map'}
                        </button>
                        <button
                          onClick={useCurrentLocation}
                          disabled={locating}
                          className="flex items-center gap-1 text-[10px] font-ui tracking-wide text-warm-cream/40 hover:text-spiritual-gold transition-colors disabled:opacity-50"
                        >
                          {locating ? <Loader2 size={11} className="animate-spin" /> : <LocateFixed size={11} />}
                          Auto-detect
                        </button>
                      </div>

                      {locationResults.length > 0 && (
                        <div className="mt-2 rounded-lg overflow-hidden" style={{ border: '1px solid rgba(212,175,55,0.15)' }}>
                          {locationResults.map((result, i) => (
                            <button
                              key={`${result.lat}-${result.lng}-${i}`}
                              onClick={() => selectMyLocation(result)}
                              className="w-full text-left px-3 py-2 text-[11px] text-warm-cream/70 hover:bg-white/5 transition-colors flex items-start gap-2"
                              style={{ borderBottom: i < locationResults.length - 1 ? '1px solid rgba(212,175,55,0.08)' : 'none' }}
                            >
                              <LocateFixed size={11} className="text-spiritual-gold/60 flex-shrink-0 mt-0.5" />
                              <span className="line-clamp-2">{result.name}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {myLocation && distanceToPeethamKm !== null && (
                        <p className="mt-2 font-ui text-[10px] tracking-wide text-spiritual-gold">
                          ≈ {Math.round(distanceToPeethamKm)} km straight-line to Sri Siddheswari Peetham
                        </p>
                      )}
                    </div>

                    <div className="px-4 pt-3">
                      <p className="font-ui text-[9px] tracking-[0.2em] uppercase text-warm-cream/35">
                        {myLocation ? 'Select a destination — e.g. an airport' : 'Select a point to route from'}
                      </p>
                    </div>

                    <div className="max-h-64 overflow-y-auto route-panel-scrollbar" data-lenis-prevent>
                      {(['air', 'rail', 'road'] as RouteCategory[]).map(category => (
                        <div key={category} className="px-4 py-3" style={{ borderBottom: '1px solid rgba(212,175,55,0.06)' }}>
                          <div className="flex items-center gap-2 mb-2 text-spiritual-gold/80">
                            {(() => { const { Icon } = ROUTE_CATEGORY_META[category]; return <Icon size={12} />; })()}
                            <p className="font-ui text-[9px] tracking-[0.2em] uppercase">{ROUTE_CATEGORY_META[category].label}</p>
                          </div>
                          <div className="flex flex-col gap-1">
                            {ROUTE_POINTS.filter(p => p.category === category).map(point => (
                              <button
                                key={point.id}
                                onClick={() => showRoute(point)}
                                className="text-left px-3 py-2 rounded-lg transition-all flex items-center justify-between gap-2"
                                style={
                                  activeRouteId === point.id
                                    ? { background: 'rgba(212,175,55,0.14)', color: '#D4AF37' }
                                    : { background: 'transparent', color: 'rgba(253,251,247,0.7)' }
                                }
                                onMouseEnter={e => { if (activeRouteId !== point.id) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)'; }}
                                onMouseLeave={e => { if (activeRouteId !== point.id) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                              >
                                <span className="text-xs">{point.name}</span>
                                <span className="font-ui text-[9px] text-warm-cream/35 flex-shrink-0">{point.approx}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center text-warm-cream/30 hover:text-warm-cream transition-colors flex-shrink-0" style={{ border: '1px solid rgba(212,175,55,0.12)' }}>
                <X size={15} />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default VirtualTourMap;
