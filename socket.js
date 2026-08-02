const { connectDB, sql } = require("./utils/db");


module.exports = (io) => {


    io.on("connection", (socket) => {


        console.log("================================");
        console.log("User Connected :", socket.id);
        console.log("================================");


        // ==========================
        // LOGIN
        // ==========================

        socket.on("login", async (userId) => {

            try {

                const pool = await connectDB();

                await pool.request()
                    .input("userId", sql.Int, userId)
                    .input("socketId", sql.NVarChar, socket.id)
                    .query(`
                UPDATE Users
                SET
                    SocketId = @socketId,
                    IsOnline = 1
                WHERE UserId = @userId
            `);

                const result = await pool.request()
                    .input("userId", sql.Int, userId)
                    .query(`
                SELECT Name
                FROM Users
                WHERE UserId=@userId
            `);

                const userName = result.recordset[0].Name;

                console.log(`🟢 ${userName} Online`);

                // 👇 নতুন: বাকি সবাইকে জানানো যে এই user online হলো
                io.emit("user-online", {
                    userId,
                    name: userName
                });

                // 👇 নতুন: এই user-কে আগে থেকে online থাকা বাকিদের লিস্ট পাঠানো
                const onlineUsersResult = await pool.request()
                    .input("userId", sql.Int, userId)
                    .query(`
                SELECT UserId, Name
                FROM Users
                WHERE IsOnline = 1 AND UserId <> @userId
            `);

                socket.emit("online-users", onlineUsersResult.recordset.map(u => ({
                    userId: u.UserId,
                    name: u.Name
                })));

            }
            catch (err) {
                console.log(err);
            }

        });

        socket.on("logout", async ({ userId }) => {
            try {
                const pool = await connectDB();

                await pool.request()
                    .input("userId", sql.Int, userId)
                    .query(`
                UPDATE Users
                SET
                    IsOnline = 0,
                    SocketId = NULL
                WHERE UserId = @userId
            `);

                console.log(`🔴 User ${userId} logged out`);

                io.emit("user-offline", {
                    userId
                });

            } catch (err) {
                console.error(err);
            }
        });





        // ==========================
        // CALL USER
        // ==========================


        socket.on("call-user", async (data) => {


            try {


                const { callerId, receiverId } = data;


                const pool = await connectDB();



                const receiverResult = await pool.request()

                    .input("receiverId", sql.Int, receiverId)

                    .query(`
                    SELECT UserId,Name,SocketId,IsOnline
                    FROM Users
                    WHERE UserId=@receiverId
                `);



                if (receiverResult.recordset.length === 0) {

                    return socket.emit("call-failed", {
                        message: "Receiver Not Found"
                    });

                }



                const receiver = receiverResult.recordset[0];



                if (!receiver.IsOnline || !receiver.SocketId) {


                    return socket.emit("call-failed", {

                        message: `${receiver.Name} is Offline`

                    });


                }



                const callerResult = await pool.request()

                    .input("callerId", sql.Int, callerId)

                    .query(`
                    SELECT UserId,Name
                    FROM Users
                    WHERE UserId=@callerId
                `);



                const caller = callerResult.recordset[0];



                console.log(
                    `${caller.Name} calling ${receiver.Name}`
                );



                io.to(receiver.SocketId)
                    .emit("incoming-call", {

                        callerId: caller.UserId,
                        callerName: caller.Name

                    });



            }
            catch (err) {

                console.log(err);

            }


        });







        // ==========================
        // ACCEPT CALL
        // ==========================


        socket.on("accept-call", async (data) => {


            try {


                const { callerId, receiverId } = data;


                const pool = await connectDB();



                const result = await pool.request()

                    .input("callerId", sql.Int, callerId)

                    .query(`
                    SELECT SocketId
                    FROM Users
                    WHERE UserId=@callerId
                `);



                if (result.recordset.length) {


                    io.to(result.recordset[0].SocketId)
                        .emit("call-accepted", {

                            receiverId

                        });


                }



            }
            catch (err) {

                console.log(err);

            }


        });








        // ==========================
        // REJECT CALL
        // ==========================


        socket.on("reject-call", async (data) => {


            try {


                const { callerId } = data;


                const pool = await connectDB();



                const result = await pool.request()

                    .input("callerId", sql.Int, callerId)

                    .query(`
                    SELECT SocketId
                    FROM Users
                    WHERE UserId=@callerId
                `);



                if (result.recordset.length) {


                    io.to(result.recordset[0].SocketId)
                        .emit("call-rejected");


                }



            }
            catch (err) {

                console.log(err);

            }


        });







        // ==========================
        // END CALL
        // ==========================


        socket.on("end-call", async (data) => {


            try {


                const { receiverId } = data;


                const pool = await connectDB();



                const result = await pool.request()

                    .input("receiverId", sql.Int, receiverId)

                    .query(`
                    SELECT SocketId
                    FROM Users
                    WHERE UserId=@receiverId
                `);



                if (result.recordset.length) {


                    io.to(result.recordset[0].SocketId)
                        .emit("call-ended");


                }



            }
            catch (err) {

                console.log(err);

            }


        });










        // ==========================
        // WEBRTC OFFER
        // ==========================


        socket.on("offer", async (data) => {


            try {


                const { receiverId, callerId, offer } = data;



                const pool = await connectDB();



                const result = await pool.request()

                    .input("receiverId", sql.Int, receiverId)

                    .query(`
                    SELECT SocketId
                    FROM Users
                    WHERE UserId=@receiverId
                `);



                if (result.recordset.length) {


                    io.to(result.recordset[0].SocketId)
                        .emit("offer", {

                            callerId,
                            offer

                        });


                }



            }
            catch (err) {

                console.log(err);

            }


        });








        // ==========================
        // WEBRTC ANSWER
        // ==========================


        socket.on("answer", async (data) => {


            try {


                const { callerId, answer } = data;



                const pool = await connectDB();



                const result = await pool.request()

                    .input("callerId", sql.Int, callerId)

                    .query(`
                    SELECT SocketId
                    FROM Users
                    WHERE UserId=@callerId
                `);



                if (result.recordset.length) {


                    io.to(result.recordset[0].SocketId)
                        .emit("answer", {

                            answer

                        });


                }



            }
            catch (err) {

                console.log(err);

            }


        });








        // ==========================
        // ICE CANDIDATE
        // ==========================


        socket.on("ice-candidate", async (data) => {


            try {


                const { targetUserId, candidate } = data;



                const pool = await connectDB();



                const result = await pool.request()

                    .input("userId", sql.Int, targetUserId)

                    .query(`
                    SELECT SocketId
                    FROM Users
                    WHERE UserId=@userId
                `);



                if (result.recordset.length) {


                    io.to(result.recordset[0].SocketId)
                        .emit("ice-candidate", {

                            candidate

                        });


                }



            }
            catch (err) {

                console.log(err);

            }


        });









        // ==========================
        // DISCONNECT
        // ==========================


        socket.on("disconnect", async () => {


            try {


                const pool = await connectDB();



                const result = await pool.request()

                    .input("socketId", sql.NVarChar, socket.id)

                    .query(`
                    SELECT UserId,Name
                    FROM Users
                    WHERE SocketId=@socketId
                `);



                if (result.recordset.length) {


                    const user = result.recordset[0];



                    await pool.request()

                        .input("socketId", sql.NVarChar, socket.id)

                        .query(`
                        UPDATE Users
                        SET
                            SocketId=NULL,
                            IsOnline=0
                        WHERE SocketId=@socketId
                    `);



                    console.log(`🔴 ${user.Name} Offline`);



                    io.emit("user-offline", {

                        userId: user.UserId,
                        name: user.Name

                    });


                }


            }
            catch (err) {

                console.log(err);

            }


        });



    });


};