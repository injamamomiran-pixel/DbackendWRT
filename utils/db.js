const sql = require("mssql/msnodesqlv8");

const config = {
    connectionString:
        "Driver={ODBC Driver 18 for SQL Server};Server=.\\SQLEXPRESS;Database=WebRTCVoiceDB;Trusted_Connection=Yes;TrustServerCertificate=Yes;"
};

async function connectDB() {
    try {
        const pool = await sql.connect(config);
        console.log("✅ SQL Server Connected Successfully");
        return pool;
    } catch (err) {
        console.error(err);
    }
}

module.exports = {
    sql,
    connectDB
};