import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Users, Truck, Navigation, Eye, EyeOff } from 'lucide-react';

// Simulação de motoristas em localizações reais do Recife
const INITIAL_DRIVERS = [
  { id: 1, name: 'João Silva', lat: -8.0629, lng: -34.8712, active: true, lastUpdate: new Date(), location: 'Boa Viagem' },
  { id: 2, name: 'Maria Santos', lat: -8.0476, lng: -34.8770, active: true, lastUpdate: new Date(), location: 'Recife Antigo' },
  { id: 3, name: 'Pedro Costa', lat: -8.0139, lng: -34.9004, active: false, lastUpdate: new Date(), location: 'Casa Forte' },
  { id: 4, name: 'Ana Oliveira', lat: -8.1133, lng: -34.8889, active: true, lastUpdate: new Date(), location: 'Imbiribeira' },
  { id: 5, name: 'Carlos Souza', lat: -8.0522, lng: -34.8951, active: true, lastUpdate: new Date(), location: 'Boa Vista' },
  { id: 6, name: 'Juliana Lima', lat: -8.0320, lng: -34.9185, active: false, lastUpdate: new Date(), location: 'Parnamirim' },
  { id: 7, name: 'Roberto Alves', lat: -8.0892, lng: -34.8817, active: true, lastUpdate: new Date(), location: 'Pina' }
];

const DeliveryTracker = () => {
  const [view, setView] = useState('admin'); // 'admin' ou 'driver'
  const [drivers, setDrivers] = useState(INITIAL_DRIVERS);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [driverMode, setDriverMode] = useState(null);
  const [tracking, setTracking] = useState(false);
  const [shareLink, setShareLink] = useState('');
  const [myLocation, setMyLocation] = useState(null);
  const [locationError, setLocationError] = useState('');
  const watchIdRef = useRef(null);

  // Obter localização atual do usuário
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setMyLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          setLocationError('Não foi possível obter sua localização. Usando localização padrão do Recife.');
          // Localização padrão: Marco Zero, Recife Antigo
          setMyLocation({
            lat: -8.0629,
            lng: -34.8712
          });
        }
      );
    } else {
      setLocationError('Geolocalização não suportada');
      setMyLocation({
        lat: -8.0629,
        lng: -34.8712
      });
    }
  }, []);

  // Simular movimento dos motoristas ativos
  useEffect(() => {
    const interval = setInterval(() => {
      setDrivers(prev => prev.map(driver => {
        if (driver.active) {
          return {
            ...driver,
            lat: driver.lat + (Math.random() - 0.5) * 0.002,
            lng: driver.lng + (Math.random() - 0.5) * 0.002,
            lastUpdate: new Date()
          };
        }
        return driver;
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const startTracking = (driverId) => {
    if ('geolocation' in navigator) {
      setTracking(true);
      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          setDrivers(prev => prev.map(d => 
            d.id === driverId 
              ? { ...d, lat: position.coords.latitude, lng: position.coords.longitude, active: true, lastUpdate: new Date() }
              : d
          ));
        },
        (error) => {
          alert('Erro ao obter localização: ' + error.message);
          setTracking(false);
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    } else {
      alert('Geolocalização não suportada pelo navegador');
    }
  };

  const stopTracking = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
      setTracking(false);
    }
  };

  const generateLink = (driverId) => {
    const link = `${window.location.href}?driver=${driverId}`;
    setShareLink(link);
    navigator.clipboard.writeText(link);
  };

  // Verificar se há parâmetro de motorista na URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const driverId = params.get('driver');
    if (driverId) {
      setView('driver');
      setDriverMode(parseInt(driverId));
    }
  }, []);

  const AdminView = () => {
    const activeDrivers = drivers.filter(d => d.active);
    // Centro do mapa no Recife
    const centerLat = -8.0629;
    const centerLng = -34.8871;

    return (
      <div className="h-screen flex flex-col bg-gray-50">
        {/* Header */}
        <div className="bg-blue-600 text-white p-4 shadow-lg">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Truck className="w-8 h-8" />
              <div>
                <h1 className="text-2xl font-bold">Rastreamento de Entregas</h1>
                <p className="text-blue-100 text-sm">Painel Administrativo</p>
              </div>
            </div>
            <div className="flex gap-6 text-sm">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                <span>{drivers.length} Motoristas</span>
              </div>
              <div className="flex items-center gap-2">
                <Navigation className="w-5 h-5" />
                <span>{activeDrivers.length} Ativos</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 flex">
          {/* Sidebar */}
          <div className="w-80 bg-white border-r overflow-y-auto">
            <div className="p-4 border-b bg-gray-50">
              <h2 className="font-semibold text-gray-700 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Motoristas
              </h2>
            </div>
            <div className="divide-y">
              {drivers.map(driver => (
                <div 
                  key={driver.id}
                  className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${selectedDriver?.id === driver.id ? 'bg-blue-50 border-l-4 border-blue-600' : ''}`}
                  onClick={() => setSelectedDriver(driver)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-gray-900">{driver.name}</h3>
                        {driver.active ? (
                          <Eye className="w-4 h-4 text-green-500" />
                        ) : (
                          <EyeOff className="w-4 h-4 text-gray-400" />
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">ID: {driver.id}</p>
                      <div className="flex items-center gap-1 mt-2">
                        <MapPin className="w-3 h-3 text-gray-400" />
                        <span className="text-xs text-gray-600">
                          {driver.location}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        {driver.lat.toFixed(4)}, {driver.lng.toFixed(4)}
                      </p>
                    </div>
                    <div className={`w-3 h-3 rounded-full ${driver.active ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`} />
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      generateLink(driver.id);
                    }}
                    className="mt-3 w-full text-xs bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700 transition-colors"
                  >
                    Copiar Link
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Mapa */}
          <div className="flex-1 relative">
            {locationError && (
              <div className="absolute top-4 left-4 bg-yellow-100 border border-yellow-400 text-yellow-800 px-4 py-2 rounded-lg shadow-lg z-10 text-sm">
                {locationError}
              </div>
            )}
            <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
              <svg viewBox={`${centerLng - 0.05} ${centerLat - 0.06} 0.1 0.12`} className="w-full h-full">
                {/* Grid de fundo */}
                <defs>
                  <pattern id="grid" width="0.005" height="0.005" patternUnits="userSpaceOnUse">
                    <path d="M 0.005 0 L 0 0 0 0.005" fill="none" stroke="#ddd" strokeWidth="0.0001"/>
                  </pattern>
                </defs>
                <rect x={centerLng - 0.05} y={centerLat - 0.06} width="0.1" height="0.12" fill="url(#grid)" />
                
                {/* Referências do Recife */}
                <text x={-34.8770} y={-8.048} fontSize="0.002" fill="#666" fontWeight="bold">Recife Antigo</text>
                <text x={-34.8712} y={-8.064} fontSize="0.002" fill="#666" fontWeight="bold">Boa Viagem</text>
                <text x={-34.8951} y={-8.053} fontSize="0.002" fill="#666" fontWeight="bold">Boa Vista</text>
                
                {/* Minha localização */}
                {myLocation && (
                  <g>
                    <circle
                      cx={myLocation.lng}
                      cy={myLocation.lat}
                      r="0.0015"
                      fill="#3b82f6"
                      stroke="white"
                      strokeWidth="0.0003"
                      opacity="0.9"
                    />
                    <circle
                      cx={myLocation.lng}
                      cy={myLocation.lat}
                      r="0.003"
                      fill="#3b82f6"
                      opacity="0.2"
                      className="animate-pulse"
                    />
                    <text
                      x={myLocation.lng}
                      y={myLocation.lat - 0.0025}
                      fontSize="0.0012"
                      textAnchor="middle"
                      fill="#1e40af"
                      fontWeight="bold"
                    >
                      VOCÊ
                    </text>
                  </g>
                )}
                
                {/* Motoristas */}
                {drivers.map(driver => (
                  <g key={driver.id}>
                    <circle
                      cx={driver.lng}
                      cy={driver.lat}
                      r="0.001"
                      fill={driver.active ? '#10b981' : '#9ca3af'}
                      stroke="white"
                      strokeWidth="0.0003"
                      opacity={selectedDriver?.id === driver.id ? 1 : 0.7}
                      className="cursor-pointer"
                      onClick={() => setSelectedDriver(driver)}
                    />
                    <text
                      x={driver.lng}
                      y={driver.lat - 0.0015}
                      fontSize="0.001"
                      textAnchor="middle"
                      fill="#1f2937"
                      fontWeight="bold"
                    >
                      {driver.name.split(' ')[0]}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            {/* Info do motorista selecionado */}
            {selectedDriver && (
              <div className="absolute top-4 right-4 bg-white rounded-lg shadow-xl p-4 w-72">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">{selectedDriver.name}</h3>
                    <p className="text-sm text-gray-500">Motorista #{selectedDriver.id}</p>
                  </div>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${selectedDriver.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {selectedDriver.active ? 'Ativo' : 'Inativo'}
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-gray-500">Latitude:</span>
                    <span className="ml-2 font-mono">{selectedDriver.lat.toFixed(6)}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Longitude:</span>
                    <span className="ml-2 font-mono">{selectedDriver.lng.toFixed(6)}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Última atualização:</span>
                    <span className="ml-2">{selectedDriver.lastUpdate.toLocaleTimeString('pt-BR')}</span>
                  </div>
                </div>
              </div>
            )}

            {shareLink && (
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg">
                Link copiado para área de transferência!
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const DriverView = () => {
    const driver = drivers.find(d => d.id === driverMode);
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Navigation className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Modo Motorista</h1>
            {driver && <p className="text-gray-600 mt-2">Olá, {driver.name}!</p>}
          </div>

          {driver && (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Status:</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${tracking ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-800'}`}>
                    {tracking ? 'Rastreando' : 'Parado'}
                  </span>
                </div>
                {tracking && (
                  <div className="mt-3 space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Latitude:</span>
                      <span className="font-mono">{driver.lat.toFixed(6)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Longitude:</span>
                      <span className="font-mono">{driver.lng.toFixed(6)}</span>
                    </div>
                  </div>
                )}
              </div>

              {!tracking ? (
                <button
                  onClick={() => startTracking(driverMode)}
                  className="w-full bg-green-600 text-white py-4 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Navigation className="w-5 h-5" />
                  Iniciar Rastreamento
                </button>
              ) : (
                <button
                  onClick={stopTracking}
                  className="w-full bg-red-600 text-white py-4 rounded-lg font-semibold hover:bg-red-700 transition-colors"
                >
                  Parar Rastreamento
                </button>
              )}

              <div className="text-center text-sm text-gray-500 mt-4">
                <p>Sua localização será compartilhada em tempo real com o painel administrativo.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return view === 'admin' ? <AdminView /> : <DriverView />;
};

export default DeliveryTracker;