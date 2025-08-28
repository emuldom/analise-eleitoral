// pages/Dashboard.js
import React from 'react';
import { 
  Grid, 
  Card, 
  CardContent, 
  Typography, 
  Box, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow,
  Paper,
  Chip,
  Divider,
  useTheme
} from '@mui/material';
import { 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { useData } from '../context/DataContext';
import { 
  PeopleAlt, 
  HowToVote, 
  PersonAdd, 
  NotInterested,
  TrendingUp,
  TrendingDown
} from '@mui/icons-material';

const Dashboard = () => {
  const theme = useTheme();
  const { aggregatedData } = useData();
  const { general, byMunicipality } = aggregatedData;

  if (!general) return null;

  const partyData = Object.entries(general.parties)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, value]) => ({ name, value }));

  const groupData = Object.entries(general.politicalGroups)
    .map(([name, value]) => ({ name, value }));

  const turnoutRate = ((general.turnout / general.totalVoters) * 100).toFixed(2);
  const abstentionRate = ((general.abstention / general.totalVoters) * 100).toFixed(2);

  const COLORS = ['#3498db', '#27ae60', '#f39c12', '#e74c3c', '#9b59b6'];

  return (
    <Box sx={{ pb: 4 }}>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 700, color: theme.palette.primary.main }}>
        Painel de Análise Eleitoral
      </Typography>
      
      {/* Cards de resumo */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', position: 'relative', overflow: 'hidden' }}>
            <Box sx={{ 
              position: 'absolute', 
              top: 0, 
              right: 0, 
              width: 100, 
              height: 100, 
              backgroundColor: 'rgba(52, 152, 219, 0.1)',
              borderRadius: '50%',
              transform: 'translate(30%, -30%)'
            }} />
            <CardContent sx={{ position: 'relative', zIndex: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <HowToVote sx={{ mr: 1, color: theme.palette.primary.main }} />
                <Typography color="textSecondary" variant="body2">
                  Total de Votos
                </Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {general.totalVotes.toLocaleString('pt-BR')}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                <TrendingUp sx={{ mr: 0.5, color: theme.palette.success.main, fontSize: 18 }} />
                <Typography variant="body2" color="success.main">
                  +12.5% vs eleição anterior
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', position: 'relative', overflow: 'hidden' }}>
            <Box sx={{ 
              position: 'absolute', 
              top: 0, 
              right: 0, 
              width: 100, 
              height: 100, 
              backgroundColor: 'rgba(39, 174, 96, 0.1)',
              borderRadius: '50%',
              transform: 'translate(30%, -30%)'
            }} />
            <CardContent sx={{ position: 'relative', zIndex: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <PeopleAlt sx={{ mr: 1, color: theme.palette.success.main }} />
                <Typography color="textSecondary" variant="body2">
                  Eleitores Aptos
                </Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {general.totalVoters.toLocaleString('pt-BR')}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                <TrendingUp sx={{ mr: 0.5, color: theme.palette.success.main, fontSize: 18 }} />
                <Typography variant="body2" color="success.main">
                  +8.2% vs eleição anterior
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', position: 'relative', overflow: 'hidden' }}>
            <Box sx={{ 
              position: 'absolute', 
              top: 0, 
              right: 0, 
              width: 100, 
              height: 100, 
              backgroundColor: 'rgba(243, 156, 18, 0.1)',
              borderRadius: '50%',
              transform: 'translate(30%, -30%)'
            }} />
            <CardContent sx={{ position: 'relative', zIndex: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <PersonAdd sx={{ mr: 1, color: theme.palette.warning.main }} />
                <Typography color="textSecondary" variant="body2">
                  Comparecimento
                </Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {general.turnout.toLocaleString('pt-BR')} ({turnoutRate}%)
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                <TrendingUp sx={{ mr: 0.5, color: theme.palette.success.main, fontSize: 18 }} />
                <Typography variant="body2" color="success.main">
                  +4.3% vs eleição anterior
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', position: 'relative', overflow: 'hidden' }}>
            <Box sx={{ 
              position: 'absolute', 
              top: 0, 
              right: 0, 
              width: 100, 
              height: 100, 
              backgroundColor: 'rgba(231, 76, 60, 0.1)',
              borderRadius: '50%',
              transform: 'translate(30%, -30%)'
            }} />
            <CardContent sx={{ position: 'relative', zIndex: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <NotInterested sx={{ mr: 1, color: theme.palette.error.main }} />
                <Typography color="textSecondary" variant="body2">
                  Abstenções
                </Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {general.abstention.toLocaleString('pt-BR')} ({abstentionRate}%)
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                <TrendingDown sx={{ mr: 0.5, color: theme.palette.success.main, fontSize: 18 }} />
                <Typography variant="body2" color="success.main">
                  -4.3% vs eleição anterior
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Gráficos */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                Votos por Partido (Top 10)
              </Typography>
              <Box sx={{ height: 350 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={partyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip 
                      formatter={(value) => [value.toLocaleString('pt-BR'), 'Votos']}
                      contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    />
                    <Bar dataKey="value" fill="#3498db" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                Distribuição por Grupo Político
              </Typography>
              <Box sx={{ height: 350 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={groupData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {groupData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value) => [value.toLocaleString('pt-BR'), 'Votos']}
                      contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    />
                    <Legend 
                      verticalAlign="bottom" 
                      height={36}
                      formatter={(value) => <span style={{ fontSize: 12 }}>{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabela de municípios */}
      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Votos por Município
          </Typography>
          <TableContainer component={Paper} sx={{ borderRadius: 2, overflow: 'hidden' }}>
            <Table>
              <TableHead sx={{ backgroundColor: theme.palette.primary.main }}>
                <TableRow>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Município</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Estado</TableCell>
                  <TableCell align="right" sx={{ color: 'white', fontWeight: 600 }}>Total de Votos</TableCell>
                  <TableCell align="right" sx={{ color: 'white', fontWeight: 600 }}>Esquerda</TableCell>
                  <TableCell align="right" sx={{ color: 'white', fontWeight: 600 }}>Direita</TableCell>
                  <TableCell align="right" sx={{ color: 'white', fontWeight: 600 }}>Centro</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {byMunicipality
                  .sort((a, b) => b.totalVotes - a.totalVotes)
                  .slice(0, 20)
                  .map((row, index) => (
                    <TableRow key={index} sx={{ '&:nth-of-type(odd)': { backgroundColor: 'rgba(0, 0, 0, 0.02)' } }}>
                      <TableCell sx={{ fontWeight: 500 }}>{row.municipality}</TableCell>
                      <TableCell>
                        <Chip 
                          label={row.state} 
                          size="small" 
                          sx={{ 
                            backgroundColor: theme.palette.primary.light, 
                            color: theme.palette.primary.dark,
                            fontWeight: 500
                          }} 
                        />
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        {row.totalVotes.toLocaleString('pt-BR')}
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                          <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#27ae60', mr: 1 }} />
                          {row.politicalGroups.Esquerda.toLocaleString('pt-BR')}
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                          <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#e74c3c', mr: 1 }} />
                          {row.politicalGroups.Direita.toLocaleString('pt-BR')}
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                          <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#f39c12', mr: 1 }} />
                          {row.politicalGroups.Centro.toLocaleString('pt-BR')}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Dashboard;