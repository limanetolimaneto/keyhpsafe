import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useState } from 'react';
import { useContent } from '../../context/ContentContext';

export default function AreaSelectorPopup() {
    const{pop, setPop} = useContent()
    const occ = pop.occ
    const setOcc = pop.setOcc
    const geoJsonData = JSON.parse(pop.areaSelector)
    const [selectedArea, setSelectedArea] = useState(occ.zone || '');

    const onClose = () => {
        setPop({
            frame:false,
            name:'',
            areaSelector:'',
            occ:'',
            setOcc:'',
            regionCenterLat:'',
            regionCenterLon:','
        })
    }

    const onFeatureClick = (feature) => {
        const areaName = feature.properties.name;
        if (selectedArea === areaName) {
            // Desselecionar
            setSelectedArea('');
            setOcc(prev => ({ ...prev, zone: '' }));
            onClose();
        } else {
            // Selecionar
            setSelectedArea(areaName);
            setOcc(prev => ({ ...prev, zone: areaName }));
            onClose(); // Fecha o popup
        }
    };


    const onEachFeature = (feature, layer) => {
        layer.on({
            click: () => onFeatureClick(feature),
        });
        // Estilo dinâmico para destacar a área selecionada
        const name = feature.properties.name;
        const isSelected = name === selectedArea;
        layer.setStyle({
            color: isSelected ? 'yellow' : feature.properties.color || '#3388ff',
            weight: isSelected ? 5 : 2,
            fillOpacity: 0.4,
        });
        // Tooltip opcional
        layer.bindTooltip(name, { permanent: false, direction: 'top' });
    };

  return (
    <div style={{ width: '100%', height: '570px' }}>
        <div style={{position: 'absolute',
                        width: '98%',
                        backgroundColor: 'rgba(255,255,255)',
                        padding: '2px 1%',
                        borderRadius: '4px',
                        zIndex: 1000,
                        boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                        display: 'flex',
                        justifyContent: 'space-between'

                    }}>
            <label style={{fontSize: '0.9rem',paddingLeft:'40px'}}>
                CLICK ON THE DESIRED ZONE TO SELECT IT</label>            
            <button 
                className="tool-btn-cancel"
                onClick={() => setPop({frame:false})}
            >
                CLOSE
            </button>
        </div>
        <MapContainer center={[pop.regionCenterLat, pop.regionCenterLon ]} zoom={13} style={{ width: '100%', height: '100%' }}>
            <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
            />
            <GeoJSON data={geoJsonData} onEachFeature={onEachFeature} />
        </MapContainer>
    </div>
  );
}
