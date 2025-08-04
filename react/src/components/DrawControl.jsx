import { useEffect, useRef, useState } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet-draw';
import { unlock } from '../utils/unlockUtils';
import { useAuth } from '../context/AuthContext';

const DrawControl = ({ allZones, setAllZones }) => {
  const { user } = useAuth();
  const map = useMap();
  const [div, setDiv] = useState(false);
  const [lastLayer, setLastLayer] = useState(null);
  const [selectedColor, setSelectedColor] = useState('#3388ff'); // default color
  const drawnItemsRef = useRef(null);

  const handleDiv = (instruction) => {
    if (instruction === 'save' && lastLayer) {
      const zoneName = document.getElementById('zoneName').value;

      // Ensures that the feature object exists
      lastLayer.feature = lastLayer.feature || { type: 'Feature', properties: {} };

      // Adds the data
      lastLayer.feature.properties.name = zoneName;
      lastLayer.feature.properties.color = selectedColor;

      // Applies the style
      lastLayer.setStyle({ color: selectedColor });

      lastLayer.bindTooltip(zoneName, {
        permanent: true,
        direction: 'center',
        className: 'polygon-label'
      }).openTooltip();

      setDiv(false);
      setLastLayer(null);

      // Updates the zones
      if (drawnItemsRef.current) {
        setAllZones(drawnItemsRef.current.toGeoJSON());
      }

    } else {
      setDiv(false);
      setLastLayer(null);
    }
  };

  useEffect(() => {
    if (!map) return;
    const drawnItems = new L.FeatureGroup();
    drawnItemsRef.current = drawnItems;
    map.addLayer(drawnItems);

    // ✅ Loads existing zones on the map
    if (allZones && allZones.features) {
      L.geoJSON(allZones, {
        style: (feature) => ({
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
          drawnItems.addLayer(layer);
        },
      });
    }

    const drawControl = new L.Control.Draw({
      edit: { featureGroup: drawnItems },
      draw: {
        polygon: true,
        polyline: false,
        rectangle: false,
        circle: false,
        marker: false,
        circlemarker: false,
      },
    });

    {unlock(user, 'regions','manage_zones') && 
      map.addControl(drawControl);
    }

    map.on(L.Draw.Event.CREATED, (event) => {
      const layer = event.layer;
      drawnItems.addLayer(layer);
      setLastLayer(layer);
      setDiv(true);
    });

    map.on(L.Draw.Event.EDITED, () => {
      if (drawnItemsRef.current) {
        setAllZones(drawnItemsRef.current.toGeoJSON());
      }
    });

    map.on(L.Draw.Event.DELETED, () => {
      if (drawnItemsRef.current) {
        setAllZones(drawnItemsRef.current.toGeoJSON());
      }
    });

    return () => {
      map.removeControl(drawControl);
      map.removeLayer(drawnItems);
    };
  }, [map]);

  const colors = ['#3388ff', '#ff5733', '#28a745', '#ffc107', '#6f42c1', '#8b0000', '#244258', '#e48d0b'];

  return (
    <div className={div ? 'divDraw' : 'divDrawNone'}>
      <label>NAME </label>
      <input type="text" id="zoneName" />
      <br /><br />

      <label>COLOR</label>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '5px' }}>
        {colors.map((color) => (
          <div
            key={color}
            onClick={() => setSelectedColor(color)}
            style={{
              width: '24px',
              height: '24px',
              backgroundColor: color,
              borderRadius: '50%',
              border: selectedColor === color ? '3px solid white' : '1px solid #ccc',
              cursor: 'pointer',
            }}
          />
        ))}
      </div>
      <br />

      <button type="button" onClick={() => handleDiv('save')}>SAVE</button>&nbsp;&nbsp;
      <button type="button" onClick={() => handleDiv('cancel')}>CANCEL</button>

      <style>{`
        .divDraw {
          display: block;
          position: absolute;
          width: 280px;
          top: 200px;
          left: 300px;
          z-index: 1000;
          background-color: grey;
          padding: 10px;
          text-align: center;
          border-radius: 4px;
          color: white;
        }
        .divDrawNone {
          display: none;
        }
      `}</style>
    </div>
  );
};

export default DrawControl;
