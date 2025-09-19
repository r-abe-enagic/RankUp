import React from 'react';
import { Container, Paper, Typography, Box, Button, List, ListItem, ListItemButton, ListItemText } from '@mui/material';
import { useNavigate } from 'react-router-dom';

function App() {
  const navigate = useNavigate();
  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={4} sx={{ p: 5 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', mb: 4, textAlign: 'center' }}>
          機能一覧
        </Typography>
        <List>
          <ListItem disablePadding>
            <ListItemButton onClick={() => navigate('/promotion-search')}>
              <ListItemText primary="昇格者情報検索" />
            </ListItemButton>
          </ListItem>
          {/* ここに他機能のダミーリンクを追加可能 */}
          {/* <ListItem disablePadding>
            <ListItemButton onClick={() => navigate('/price-update')}>
              <ListItemText primary="客単価一括更新" />
            </ListItemButton>
          </ListItem> */}
          <ListItem disablePadding>
            <ListItemButton onClick={() => navigate('/email-csv')}>
              <ListItemText primary="メアド取得CSV読込" />
            </ListItemButton>
          </ListItem>
        </List>
        
      </Paper>
    </Container>
  );
}

export default App;
