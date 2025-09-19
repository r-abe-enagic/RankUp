import React, { useState } from 'react';
import Encoding from 'encoding-japanese';
import { Container, Paper, Box, Typography, TextField, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Backdrop, CircularProgress } from '@mui/material';

function parseCsvToClientIds(csvText) {
  // 数字のみの行を抽出し、重複を除外
  return Array.from(new Set(csvText.split(/\r?\n/).map(line => line.trim()).filter(line => /^\d+$/.test(line))));
}

function convertToCSV(data) {
  if (!data || data.length === 0) return '';
  const header = Object.keys(data[0]);
  const csvRows = [
    header.join(','),
    ...data.map(row => header.map(field => `"${(row[field] ?? '').toString().replace(/"/g, '""')}"`).join(','))
  ];
  return csvRows.join('\r\n');
}

function MailCsv() {
  const [csvText, setCsvText] = useState('');
  const [result, setResult] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      setCsvText(evt.target.result);
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleSearch = async () => {
    const clientIds = parseCsvToClientIds(csvText);
    if (clientIds.length === 0) {
      alert('有効なClientIDが見つかりません');
      return;
    }
    setLoading(true);
    console.log("IDたち",clientIds);
    try {
      const res = await fetch('http://localhost:5000/api/mailget', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientIds })
      });
      if (!res.ok) throw new Error('APIエラー');
      const data = await res.json();
      setResult(data);
    } catch (err) {
      alert('検索エラー: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCSV = () => {
    const csv = convertToCSV(result);
    const sjisArray = Encoding.convert(Encoding.stringToCode(csv), 'SJIS', 'UNICODE');
    const blob = new Blob([new Uint8Array(sjisArray)], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'mail_result.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={loading}>
        <CircularProgress color="inherit" />
      </Backdrop>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', mb: 3 }}>
          ClientID→Mailアドレス取得
        </Typography>
        <Box sx={{ mb: 2 }}>
          <Button variant="outlined" component="label">
            CSVファイルを選択
            <input type="file" accept=".csv,text/csv" hidden onChange={handleFileUpload} />
          </Button>
        </Box>
        <TextField
          label="ClientID CSV (数字のみ1行1ID)"
          multiline
          minRows={6}
          value={csvText}
          onChange={e => setCsvText(e.target.value)}
          fullWidth
          sx={{ mb: 2 }}
        />
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
          <Button variant="contained" color="primary" onClick={handleSearch} disabled={loading} sx={{ width: '200px', py: 1.5 }}>
            {loading ? '検索中...' : '検索'}
          </Button>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
          <Button variant="outlined" color="secondary" onClick={handleDownloadCSV} disabled={result.length === 0}>
            CSVダウンロード
          </Button>
        </Box>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ClientID</TableCell>
                <TableCell>Mail</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {result.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={2} align="center">データがありません</TableCell>
                </TableRow>
              ) : (
                result.map((row, idx) => (
                  <TableRow key={idx}>
                    <TableCell>{row.client_id}</TableCell>
                    <TableCell>{row.mail}</TableCell>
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

export default MailCsv;