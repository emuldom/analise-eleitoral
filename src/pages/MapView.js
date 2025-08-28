// pages/MapView.js
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Grid, 
  Card, 
  CardContent, 
  Typography, 
  Box, 
  FormControl, 
  InputLabel, 
  Select, 
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Chip,
  Divider,
  useTheme
} from '@mui/material';
import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useData } from '../context/DataContext';
import { 
  FilterList, 
  Public, 
  TrendingUp, 
  LocationOn,
  LegendToggle
} from '@mui/icons-material';

// Corrigir problema com ícones do Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const MapView = () => {
  const theme = useTheme();
  const { aggregatedData } = useData();
  const { byMunicipality } = aggregatedData;
  const [viewMode, setViewMode] = useState('total');
  const [selectedState, setSelectedState] = useState('all');
  const [geoData, setGeoData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Carregar dados GeoJSON
  useEffect(() => {
    const fetchGeoData = async () => {
      try {
        const response = await fetch('/geojs-15-mun.json');
        const data = await response.json();
        setGeoData(data);
      } catch (error) {
        console.error('Erro ao carregar dados GeoJSON:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchGeoData();
  }, []);

  // Processar dados GeoJSON com informações dos municípios
  const processedGeoData = useMemo(() => {
    if (!geoData || !byMunicipality.length) return null;

    return {
      ...geoData,
      features: geoData.features.map(feature => {
        const { name, UF } = feature.properties;
        const municipalityData = byMunicipality.find(
          m => m.municipality === name && m.state === UF
        );

        return {
          ...feature,
          properties: {
            ...feature.properties,
            ...(municipalityData || {
              totalVotes: 0,
              leftVotes: 0,
              rightVotes: 0,
              centerVotes: 0
            })
          }
        };
      })
    };
  }, [geoData, byMunicipality]);

  // Determinar cor baseada no modo de visualização
  const getColor = (feature) => {
    if (!feature) return '#cccccc';
    
    let value;
    switch (viewMode) {
      case 'left':
        value = feature.properties.leftVotes || 0;
        break;
      case 'right':
        value = feature.properties.rightVotes || 0;
        break;
      case 'center':
        value = feature.properties.centerVotes || 0;
        break;
      default:
        value = feature.properties.totalVotes || 0;
    }

    // Encontrar valor máximo para normalização
    const maxValue = Math.max(
      ...byMunicipality.map(m => {
        switch (viewMode) {
          case 'left': return m.politicalGroups.Esquerda;
          case 'right': return m.politicalGroups.Direita;
          case 'center': return m.politicalGroups.Centro;
          default: return m.totalVotes;
        }
      })
    );

    // Calcular intensidade da cor (0.3 a 1.0)
    const intensity = maxValue > 0 ? 0.3 + (value / maxValue) * 0.7 : 0.3;
    
    // Cores diferentes para cada modo
    switch (viewMode) {
      case 'left':
        return `rgba(39, 174, 96, ${intensity})`; // Verde para esquerda
      case 'right':
        return `rgba(231, 76, 60, ${intensity})`; // Vermelho para direita
      case 'center':
        return `rgba(243, 156, 18, ${intensity})`; // Amarelo para centro
      default:
        return `rgba(52, 152, 219, ${intensity})`; // Azul para total
    }
  };

  // Filtrar dados por estado
  const filteredData = useMemo(() => {
    if (selectedState === 'all') return byMunicipality;
    return byMunicipality.filter(mun => mun.state === selectedState);
  }, [byMunicipality, selectedState]);

  // Obter lista de estados
  const states = useMemo(() => {
    const stateList = [...new Set(byMunicipality.map(mun => mun.state))];
    return stateList.sort();
  }, [byMunicipality]);

  // Configurar estilo para GeoJSON
  const geoJsonStyle = (feature) => ({
    fillColor: getColor(feature),
    weight: 1,
    opacity: 1,
    color: 'white',
    dashArray: '3',
    fillOpacity: 0.7
  });

  // Configurar popup para cada feature
  const onEachFeature = (feature, layer) => {
    const { name, UF, totalVotes, leftVotes, rightVotes, centerVotes } = feature.properties;
    
    const popupContent = `
      <div style="min-width: 200px; font-family: 'Inter', sans-serif;">
        <h3 style="margin: 0 0 10px 0; color: #2c3e50; font-size: 16px; font-weight: 600;">${name} - ${UF}</h3>
        <div style="display: flex; align-items: center; margin-bottom: 5px;">
          <div style="width: 8px; height: 8px; border-radius: 50%; background-color: #3498db; margin-right: 8px;"></div>
          <strong>Total:</strong> ${totalVotes.toLocaleString('pt-BR')}
        </div>
        <div style="display: flex; align-items: center; margin-bottom: 5px;">
          <div style="width: 8px; height: 8px; border-radius: 50%; background-color: #27ae60; margin-right: 8px;"></div>
          <strong>Esquerda:</strong> ${leftVotes.toLocaleString('pt-BR')}
        </div>
        <div style="display: flex; align-items: center; margin-bottom: 5px;">
          <div style="width: 8px; height: 8px; border-radius: 50%; background-color: #e74c3c; margin-right: 8px;"></div>
          <strong>Direita:</strong> ${rightVotes.toLocaleString('pt-BR')}
        </div>
        <div style="display: flex; align-items: center;">
          <div style="width: 8px; height: 8px; border-radius: 50%; background-color: #f39c12; margin-right: 8px;"></div>
          <strong>Centro:</strong> ${centerVotes.toLocaleString('pt-BR')}
        </div>
      </div>
    `;
    
    layer.bindPopup(popupContent);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress size={60} thickness={4} />
      </Box>
    );
  }

  return (
    <Box sx={{ pb: 4 }}>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 700, color: theme.palette.primary.main }}>
        Mapa Interativo de Votos
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Distribuição Geográfica dos Votos
                </Typography>
                <Chip 
                  icon={<LocationOn />} 
                  label="Mapa Interativo" 
                  color="primary" 
                  variant="outlined" 
                  size="small" 
                />
              </Box>
              <Box sx={{ height: 500, borderRadius: 2, overflow: 'hidden', border: '1px solid rgba(0,0,0,0.1)' }}>
                {processedGeoData ? (
                  <MapContainer 
                    center={[-15.7801, -47.9292]} 
                    zoom={4} 
                    style={{ height: '100%', width: '100%' }}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    <GeoJSON
                      data={processedGeoData}
                      style={geoJsonStyle}
                      onEachFeature={onEachFeature}
                    />
                  </MapContainer>
                ) : (
                  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                    <Typography color="textSecondary">Não foi possível carregar os dados do mapa</Typography>
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <FilterList sx={{ mr: 1, color: theme.palette.primary.main }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Filtros
                </Typography>
              </Box>
              
              <Box sx={{ mb: 3 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Visualização</InputLabel>
                  <Select
                    value={viewMode}
                    onChange={(e) => setViewMode(e.target.value)}
                    label="Visualização"
                  >
                    <MenuItem value="total">
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#3498db', mr: 1 }} />
                        Total de Votos
                      </Box>
                    </MenuItem>
                    <MenuItem value="left">
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#27ae60', mr: 1 }} />
                        Esquerda
                      </Box>
                    </MenuItem>
                    <MenuItem value="right">
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#e74c3c', mr: 1 }} />
                        Direita
                      </Box>
                    </MenuItem>
                    <MenuItem value="center">
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#f39c12', mr: 1 }} />
                        Centro
                      </Box>
                    </MenuItem>
                  </Select>
                </FormControl>
              </Box>
              
              <Box>
                <FormControl fullWidth size="small">
                  <InputLabel>Estado</InputLabel>
                  <Select
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    label="Estado"
                  >
                    <MenuItem value="all">
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Public sx={{ mr: 1, fontSize: 18 }} />
                        Todos os Estados
                      </Box>
                    </MenuItem>
                    {states.map(state => (
                      <MenuItem key={state} value={state}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Chip 
                            label={state} 
                            size="small" 
                            sx={{ 
                              mr: 1, 
                              backgroundColor: theme.palette.primary.light, 
                              color: theme.palette.primary.dark,
                              fontWeight: 500,
                              height: 24
                            }} 
                          />
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              
              <Divider sx={{ my: 3 }} />
              
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <LegendToggle sx={{ mr: 1, color: theme.palette.primary.main }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Legenda
                </Typography>
              </Box>
              
              <Box sx={{ mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Box sx={{ 
                    width: 20, 
                    height: 20, 
                    backgroundColor: viewMode === 'total' ? 'rgba(52, 152, 219, 0.3)' : 
                                    viewMode === 'left' ? 'rgba(39, 174, 96, 0.3)' :
                                    viewMode === 'right' ? 'rgba(231, 76, 60, 0.3)' :
                                    'rgba(243, 156, 18, 0.3)', 
                    mr: 1,
                    border: '1px solid #ccc',
                    borderRadius: 4
                  }} />
                  <Typography variant="body2">Menor votação</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Box sx={{ 
                    width: 20, 
                    height: 20, 
                    backgroundColor: viewMode === 'total' ? 'rgba(52, 152, 219, 1)' : 
                                    viewMode === 'left' ? 'rgba(39, 174, 96, 1)' :
                                    viewMode === 'right' ? 'rgba(231, 76, 60, 1)' :
                                    'rgba(243, 156, 18, 1)', 
                    mr: 1,
                    border: '1px solid #ccc',
                    borderRadius: 4
                  }} />
                  <Typography variant="body2">Maior votação</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <TrendingUp sx={{ mr: 1, color: theme.palette.primary.main }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Top Municípios
                </Typography>
                <Chip 
                  label={selectedState === 'all' ? 'Brasil' : selectedState} 
                  size="small" 
                  sx={{ 
                    ml: 1, 
                    backgroundColor: theme.palette.primary.light, 
                    color: theme.palette.primary.dark,
                    fontWeight: 500
                  }} 
                />
              </Box>
              
              <TableContainer component={Paper} sx={{ borderRadius: 2, overflow: 'hidden' }}>
                <Table>
                  <TableHead sx={{ backgroundColor: theme.palette.primary.main }}>
                    <TableRow>
                      <TableCell sx={{ color: 'white', fontWeight: 600 }}>Município</TableCell>
                      <TableCell align="right" sx={{ color: 'white', fontWeight: 600 }}>Votos</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredData
                      .sort((a, b) => b.totalVotes - a.totalVotes)
                      .slice(0, 10)
                      .map((row, index) => (
                        <TableRow key={index} sx={{ '&:nth-of-type(odd)': { backgroundColor: 'rgba(0, 0, 0, 0.02)' } }}>
                          <TableCell sx={{ fontWeight: 500 }}>{row.municipality}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600 }}>
                            {row.totalVotes.toLocaleString('pt-BR')}
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default MapView;