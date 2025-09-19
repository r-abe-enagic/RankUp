const express = require('express')
const sql = require('mssql')
const cors = require('cors')
const app = express()
const PORT = 5000

// DB接続設定
const dbConfig = require('./dbConfig')

console.log('server.js has been called')
app.use(cors())
app.use(express.json())

app.get('/api/list', async (req, res) => {
  // クライアントから startDate と endDate を受け取るように変更
  const {
    company_id,
    rank_id,
    startDate, // 調査開始日 (例: '20250101')
    endDate // 調査終了日 (例: '20250131')
  } = req.query

  console.log('Received query:', req.query) // デバッグログ

  try {
    await sql.connect(dbConfig)

    let conditions = []
    let inputParams = {}

    // company_id の条件
    if (company_id) {
      conditions.push(`mc.company_id = @company_id`)
      inputParams['company_id'] = parseInt(company_id)
    }

    // rank_id の条件
    if (rank_id) {
      conditions.push(`vca.rank_id = @rank_id_main`)
      conditions.push(`tc.rank_id = @rank_id`)
      inputParams['rank_id_main'] = parseInt(rank_id)
      // サブクエリ用のパラメータも必要です
      inputParams['rank_id'] = parseInt(rank_id)
    }

    // apprvl_stts_code の条件（固定値）
    conditions.push(`ta.apprvl_stts_code = 5`)

    // --- 日付範囲の条件判定 ---
    // 調査開始日の条件を追加
    if (startDate && startDate.length === 8) {
      // ta.apprvl_date が startDate 以降であること
      conditions.push(
        `CAST(ta.apprvl_date AS DATE) >= CONVERT(date, @startDate, 112)`
      )
      inputParams['startDate'] = startDate
      console.log('startDate condition added:', startDate)
    }

    // 調査終了日の条件を追加
    if (endDate && endDate.length === 8) {
      // ta.apprvl_date が endDate 以前であること
      conditions.push(
        `CAST(ta.apprvl_date AS DATE) <= CONVERT(date, @endDate, 112)`
      )
      inputParams['endDate'] = endDate
      console.log('endDate condition added:', endDate)
    }

    const whereClause =
      conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : ''

    console.log('whereclauseの中身', whereClause)
    const query = `
          SELECT vca.client_id, vca.client_name, vca.prefix_name, vca.first_name, vca.middle_name, vca.last_name, vca.suffix_name, vca.work_name, vca.name_dsp_code, vca.work_name_used_flag, vca.rank_id, vca.mail, FORMAT(t2.last_apprvl_date, 'yyyyMMdd') AS last_apprvl_date, t2.rprsnttv_client_id --代表顧客IDの追加 
          FROM vw_client_apprvd vca INNER JOIN ms_department md ON md.department_id = vca.department_id INNER JOIN ms_branch mb ON mb.branch_id = md.branch_id INNER JOIN ms_company mc ON mc.company_id = mb.company_id INNER JOIN ( SELECT tc.client_id, tc.client_sqno, tc.rprsnttv_client_id, ta.last_apprvl_date FROM tr_client tc INNER JOIN tr_application ta ON ta.application_id = tc.application_id INNER JOIN ( SELECT tc.client_id, MIN(tc.client_sqno) AS client_sqno FROM tr_client tc INNER JOIN tr_application ta ON ta.application_id = tc.application_id WHERE tc.rank_id = @rank_id -- サブクエリ内のrank_id 
          AND tc.client_id IN ( SELECT vca.client_id FROM vw_client_apprvd vca INNER JOIN ms_department md ON md.department_id = vca.department_id INNER JOIN ms_branch mb ON mb.branch_id = md.branch_id INNER JOIN ms_company mc ON mc.company_id = mb.company_id WHERE mc.company_id = @company_id AND vca.rank_id = @rank_id -- サブクエリ内のrank_id 
          ) AND tc.client_sqno <> 1 AND ta.apprvl_stts_code = 5 GROUP BY tc.client_id ) t1 ON t1.client_id = tc.client_id AND t1.client_sqno = tc.client_sqno WHERE ta.apprvl_stts_code = 5 ) t2 ON t2.client_id = vca.client_id WHERE mc.company_id = @company_id AND vca.rank_id = @rank_id AND CAST(t2.last_apprvl_date AS DATE) >= CONVERT(date, @startDate, 112) AND CAST(t2.last_apprvl_date AS DATE) <= CONVERT(date, @endDate, 112) ORDER BY t2.last_apprvl_date DESC `  
    const request = new sql.Request()
    request.requestTimeout = 30000000 //time out の設定

    const finalParams = { ...inputParams }
    if (finalParams.rank_id_main) {
      request.input('rank_id_main', finalParams.rank_id_main)
    }
    // 必須パラメータをセット
    request.input('company_id', finalParams.company_id)
    request.input('rank_id', finalParams.rank_id)
    if (finalParams.startDate) {
      request.input('startDate', finalParams.startDate)
    }
    if (finalParams.endDate) {
      request.input('endDate', finalParams.endDate)
    }

    console.log('Executing SQL query:', query)
    console.log('Parameters:', finalParams)

    const result = await request.query(query)
    console.log('Number of records found:', result.recordset.length)
    res.json(result.recordset)
  } catch (err) {
    console.error('DB query error:', err)
    res.status(500).send('DB query error: ' + err.message)
  }
})

app.post('/api/mailget', async (req, res) => {
  const { clientIds } = req.body
  if (!Array.isArray(clientIds) || clientIds.length === 0) {
    return res.status(400).json({ error: 'clientIds配列が必要です' })
  }
  try {
    await sql.connect(dbConfig)
    const paramNames = clientIds.map((_, idx) => `@id${idx}`)
    const query = `
      SELECT client_id, mail
      FROM tr_client
      WHERE client_id IN (${paramNames.join(',')})
    `
    const request = new sql.Request()
    clientIds.forEach((id, idx) => {
      request.input(`id${idx}`, id)
    })
    const result = await request.query(query)
    res.json(result.recordset)
  } catch (err) {
    console.error('DB query error:', err)
    res.status(500).send('DB query error: ' + err.message)
  }
})

app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
)
