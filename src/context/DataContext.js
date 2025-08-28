// context/DataContext.js
import React, { createContext, useState, useContext } from 'react';
import Papa from 'papaparse';

const DataContext = createContext();

export const DataProvider = ({ children }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const processCSV = (file) => {
    setLoading(true);
    setError(null);
    
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      transformHeader: header => header.replace(/"/g, '').trim(),
      quoteChar: '"', // Define as aspas como caractere de delimitação
      escapeChar: '"', // Define o caractere de escape
      comments: false, // Desativa comentários
      delimiter: ",", // Delimitador padrão
      newline: "", // Detecta automaticamente
      fastMode: false, // Desativa o modo rápido para melhor tratamento de campos complexos
      complete: (results) => {
        console.log('Resultado do parse:', results);
        console.log('Erros:', results.errors);
        console.log('Meta:', results.meta);
        console.log('Primeira linha:', results.data[0]);
        
        if (results.errors.length > 0) {
          // Filtra apenas erros críticos
          const criticalErrors = results.errors.filter(e => e.type !== 'TooManyFields');
          if (criticalErrors.length > 0) {
            setError('Erro ao processar arquivo CSV');
            console.error('Erros críticos no CSV:', criticalErrors);
          } else {
            // Ignora erros de TooManyFields e continua
            processData(results.data);
          }
        } else {
          processData(results.data);
        }
        setLoading(false);
      },
      error: (error) => {
        setError(error.message);
        setLoading(false);
      }
    });
  };

  const processData = (rawData) => {
    // Filtra apenas linhas com votos válidos e campos essenciais
    const validData = rawData.filter(row => 
      row.QT_VOTOS && 
      row.QT_VOTOS > 0 && 
      row.SG_PARTIDO && 
      row.NM_MUNICIPIO &&
      row.SG_UF
    );
    
    console.log('Dados válidos:', validData.length);
    setData(validData);
  };

  const getPoliticalGroup = (party) => {
    // Lista atualizada de partidos com base no seu CSV
    const leftParties = ['PSOL', 'PT', 'PCdoB', 'PSB', 'REDE', 'PV'];
    const rightParties = ['UNIÃO', 'PL', 'PP', 'REPUBLICANOS', 'PSC', 'PATRIOTA', 'PODE', 'PSDB'];
    
    if (leftParties.includes(party)) return 'Esquerda';
    if (rightParties.includes(party)) return 'Direita';
    return 'Centro';
  };

  const aggregatedData = React.useMemo(() => {
    if (!data.length) return {
      byMunicipality: [],
      general: {
        totalVotes: 0,
        totalVoters: 0,
        turnout: 0,
        abstention: 0,
        parties: {},
        politicalGroups: { Esquerda: 0, Direita: 0, Centro: 0 }
      }
    };
    
    // Agregação por município
    const byMunicipalityMap = new Map();
    
    data.forEach(row => {
      const key = `${row.NM_MUNICIPIO}-${row.SG_UF}`;
      if (!byMunicipalityMap.has(key)) {
        byMunicipalityMap.set(key, {
          municipality: row.NM_MUNICIPIO,
          state: row.SG_UF,
          totalVotes: 0,
          parties: {},
          politicalGroups: { Esquerda: 0, Direita: 0, Centro: 0 }
        });
      }
      
      const munData = byMunicipalityMap.get(key);
      const votes = parseInt(row.QT_VOTOS) || 0;
      munData.totalVotes += votes;
      
      // Por partido
      const party = row.SG_PARTIDO;
      if (party) {
        munData.parties[party] = (munData.parties[party] || 0) + votes;
        
        // Por grupo político
        const group = getPoliticalGroup(party);
        munData.politicalGroups[group] += votes;
      }
    });
    
    const byMunicipality = Array.from(byMunicipalityMap.values());
    
    // Agregação geral
    const general = {
      totalVotes: data.reduce((sum, row) => sum + (parseInt(row.QT_VOTOS) || 0), 0),
      totalVoters: data.reduce((sum, row) => sum + (parseInt(row.QT_APTOS) || 0), 0),
      turnout: data.reduce((sum, row) => sum + (parseInt(row.QT_COMPARECIMENTO) || 0), 0),
      abstention: data.reduce((sum, row) => sum + (parseInt(row.QT_ABSTENCOES) || 0), 0),
      parties: {},
      politicalGroups: { Esquerda: 0, Direita: 0, Centro: 0 }
    };
    
    data.forEach(row => {
      const votes = parseInt(row.QT_VOTOS) || 0;
      const party = row.SG_PARTIDO;
      
      if (party) {
        general.parties[party] = (general.parties[party] || 0) + votes;
        const group = getPoliticalGroup(party);
        general.politicalGroups[group] += votes;
      }
    });
    
    return {
      byMunicipality,
      general
    };
  }, [data]);

  return (
    <DataContext.Provider value={{
      data,
      aggregatedData,
      loading,
      error,
      processCSV
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);