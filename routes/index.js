const express = require("express");
const router = express.Router();

const { connectDB, sql } = require("../utils/db");

// Test API
router.get("/", (req, res) => {
    res.json({
        success: true,
        message: "API Working"
    });
});

// Login API
router.post("/login", async (req, res) => {

    try {

        const { phoneNumber } = req.body;
        console.log("Request Body:", req.body);
console.log("Phone Number:", req.body.phoneNumber);

        // Phone Number Check
        if (!phoneNumber) {
            return res.status(400).json({
                success: false,
                message: "Phone Number Required"
            });
        }

        // Database Connection
        const pool = await connectDB();

        // Find User
        const result = await pool.request()
            .input("phoneNumber", sql.NVarChar, phoneNumber)
            .query(`
                SELECT *
                FROM Users
                WHERE PhoneNumber = @phoneNumber
            `);

        // User Not Found
        if (result.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User Not Found"
            });
        }

        const user = result.recordset[0];

        // Update Online Status
        await pool.request()
            .input("userId", sql.Int, user.UserId)
            .query(`
                UPDATE Users
                SET IsOnline = 1
                WHERE UserId = @userId
            `);

        // Login Success
        return res.json({
            success: true,
            message: "Login Successful",
            user: {
                userId: user.UserId,
                name: user.Name,
                phoneNumber: user.PhoneNumber
            }
        });

    } catch (err) {

        console.error(err);

        return res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }

});

module.exports = router;