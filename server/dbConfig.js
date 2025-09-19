module.exports = {
  user: 'jpeges2user',
  password: '13GpkyNhNX1n',
  server: 'jpeges2db-stg.ckgbsc6qfrab.us-west-2.rds.amazonaws.com',  // 例: 'localhost'
  database: 'enadb_stg',
  options: {
    encrypt: false, // SQL Server が Windows認証の場合 false
    trustServerCertificate: true
  }
};