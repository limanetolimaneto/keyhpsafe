import { MapContainer, TileLayer, Marker, Popup, useMap} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import DrawControl from '../components/DrawControl';
import { useContent } from '../context/ContentContext';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';


const RenderPolygons = ({ geoJson }) => {
    const map = useMap();
    useEffect(() => {
        if (!geoJson) return;

        try {
            const layer = L.geoJSON(geoJson, {
                style: feature => ({
                    color: feature.properties?.color || '#3388ff',
                }),
                onEachFeature: (feature, layer) => {
                    if (feature.properties?.name) {
                        layer.bindTooltip(feature.properties.name, {
                            permanent: true,
                            direction: 'center',
                            className: 'polygon-label',
                        }).openTooltip();
                    }
                }
            });

            layer.addTo(map);

            return () => {
                map.removeLayer(layer); // remove ao desmontar
            };
        } catch (error) {
            console.error("Erro ao processar GeoJSON:", error);
        }
    }, [geoJson, map]);

    return null;
};

const ZoneMap = ({allZones, setAllZones}) => {
    const {user, regionActive, setRegionActive} = useAuth();
    const [details, setDetails] = useState({
        lat: 0,
        lon: 0,
        regionName: '',
        zones: ''
    });
    useEffect(()=>{
        if (regionActive.length) {
            const region = regionActive[0];
            let parsedZones = null;
                try {
                    parsedZones = typeof region.zones === 'string'
                        ? JSON.parse(region.zones)
                        : region.zones;
                } catch (e) {
                    console.error("Erro ao parsear zones:", e);
                }
            setDetails({
                lat: +region.latitude,
                lon: +region.longitude,
                regionName: region.name,
                zones: parsedZones
            });
            // console.log(parsedZones)
        }
    },[regionActive])
    return (
        <MapContainer
            key={`${details.lat}-${details.lon}`} // força o React a recriar o componente
                center={[details.lat,details.lon]}
                zoom={13}
                style={{ height: '400px', width: '100%' }}
            >
                
            <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; OpenStreetMap contributors'
            />
            <Marker position={[details.lat,details.lon]}>
                <Popup>{details.regionName}</Popup>
            </Marker>
            <RenderPolygons geoJson={details.zones} />
            {/* <DrawControl allZones={allZones} setAllZones={setAllZones} /> */}
            {/* {unlock(user,'regions','manage_zones') &&  */}
                <DrawControl
                    allZones={allZones}
                    setAllZones={setAllZones}
                />
            {/* } */}
        </MapContainer>
    );
};

export default ZoneMap;
