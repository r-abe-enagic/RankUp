import React, { useState } from 'react';
import Encoding from 'encoding-japanese';
import { Container, Paper, Box, Typography, TextField, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Select, MenuItem, InputLabel, FormControl, Backdrop, CircularProgress } from '@mui/material';

const companyOptions = [
  { value: 1, label: 'JP' },
  { value: 2, label: 'US' },
  { value: 3, label: 'CA' },
  { value: 4, label: 'MX' },
  { value: 5, label: 'EU' },
  { value: 6, label: 'RU' },
  { value: 7, label: 'BR' },
  { value: 8, label: 'TW' },
  { value: 9, label: 'KR' },
  { value: 10, label: 'HK' },
  { value: 11, label: 'AU' },
  { value: 12, label: 'PH' },
  { value: 13, label: 'SG' },
  { value: 14, label: 'MY' },
  { value: 15, label: 'ID' },
  { value: 16, label: 'TH' },
  { value: 17, label: 'MN' },
  { value: 18, label: 'IN' },
  { value: 19, label: 'DU' },
  { value: 20, label: 'CN' },
  { value: 21, label: 'NZ' },
  { value: 22, label: 'OKA' },
  { value: 23, label: 'CIS' },
  { value: 24, label: 'NG' }
];

const rankOptions = [
  { value: 1, label: '1A' },
  { value: 2, label: '2A' },
  { value: 3, label: '3A' },
  { value: 4, label: '4A' },
  { value: 5, label: '5A' },
  { value: 6, label: '6A' }
];

function PromotionSearch() {
  const [filters, setFilters] = useState({
    company_id: '',
    rank_id: '',
    startDate: '',
    endDate: ''
  });
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);

  const convertToCSV = (data) => {
    if (!data || data.length === 0) return '';
    const header = Object.keys(data[0]);
    const csvRows = [
      header.join(','),
      ...data.map(row => header.map(field => `"${(row[field] ?? '').toString().replace(/"/g, '""')}"`).join(','))
    ];
    return csvRows.join('\r\n');
  };

  const handleDownloadCSV = () => {
    const csv = convertToCSV(list);
    const sjisArray = Encoding.convert(Encoding.stringToCode(csv), 'SJIS', 'UNICODE');
    const blob = new Blob([new Uint8Array(sjisArray)], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'search_result.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleChange = e => {
    const { name, value } = e.target;
    if (name === 'startDate' || name === 'endDate') {
      const validatedValue = value.replace(/[^0-9]/g, '').slice(0, 8);
      setFilters({ ...filters, [name]: validatedValue });
    } else {
      setFilters({ ...filters, [name]: value });
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== '') {
        params.append(key, value);
      }
    });
    try {
      const res = await fetch(
        `http://localhost:5000/api/list?${params.toString()}`
      );
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const data = await res.json();
      setList(data);
    } catch (err) {
      alert('検索エラー: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Backdrop
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={loading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', mb: 3 }}>
          昇格者情報検索
        </Typography>
        <Box component="div" sx={{ display: 'grid', gridTemplateColumns: { sm: '1fr 1fr' }, gap: 2 }}>
          <FormControl fullWidth>
            <InputLabel id="company-label">会社ID</InputLabel>
            <Select
              labelId="company-label"
              name="company_id"
              value={filters.company_id}
              label="会社ID"
              onChange={handleChange}
            >
              <MenuItem value="">選択してください</MenuItem>
              {companyOptions.map(opt => (
                <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <InputLabel id="rank-label">ランクID</InputLabel>
            <Select
              labelId="rank-label"
              name="rank_id"
              value={filters.rank_id}
              label="ランクID"
              onChange={handleChange}
            >
              <MenuItem value="">選択してください</MenuItem>
              {rankOptions.map(opt => (
                <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            name="startDate"
            label="調査開始日(YYYYMMDD)"
            placeholder="例: 20250101"
            value={filters.startDate}
            onChange={handleChange}
            inputProps={{ maxLength: 8 }}
            fullWidth
          />
          <TextField
            name="endDate"
            label="調査終了日(YYYYMMDD)"
            placeholder="例: 20250131"
            value={filters.endDate}
            onChange={handleChange}
            inputProps={{ maxLength: 8 }}
            fullWidth
          />
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3, mb: 3 }}>
            <Button variant="contained" color="primary" onClick={handleSearch} sx={{ width: '200px', py: 1.5 }} disabled={loading}>
              {loading ? '検索中...' : '検索'}
            </Button>
        </Box>
        
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
           <Button
              variant="outlined"
              color="secondary"
              onClick={handleDownloadCSV}
              disabled={list.length === 0}
            >
              CSVダウンロード
            </Button>
        </Box>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>顧客ID</TableCell>
                <TableCell>名前</TableCell>
                <TableCell>ランク</TableCell>
                <TableCell>メール</TableCell>
                <TableCell>昇格日</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {list.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">データがありません</TableCell>
                </TableRow>
              ) : (
                list.map((row, idx) => (
                  <TableRow key={idx}>
                    <TableCell>{row.client_id}</TableCell>
                    <TableCell>{row.client_name}</TableCell>
                    <TableCell>{row.rank_id}</TableCell>
                    <TableCell>{row.mail}</TableCell>
                    <TableCell>{row.last_apprvl_date}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Container>
  );
}

export default PromotionSearch; 