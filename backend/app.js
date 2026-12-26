const dotnev = require("dotenv");
dotnev.config();

const express = require("express");
const { Server } = require("socket.io");
const app = express();
const port = process.env.PORT || 3003;

const bodyParse = require("body-parser");

const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const auth = require("./routes/auth.js");
const checkUser = require("./routes/UserCheck.js");
const chatapis = require("./routes/chatapis.js");
const reporting = require("./routes/report.js");
const vlogscontent = require("./routes/blogs.js");
const cors = require("cors");
const messagesroute = require("./routes/messagesapis.js");
const notification=require("./routes/notificaions.js")
const users=require("./model/signUp.js")
const ai = require("./routes/ai.js");

mongoose.connect(process.env.Mongo_Url);
mongoose.connection.on("connected", () => {
  console.log("Connected to MongoDB");
});

mongoose.connection.on("error", (err) => {
  console.log("MongoDB connection error:", err.message);
});

app.use(cors());
app.use(bodyParse.urlencoded({ extended: true }));
app.use(bodyParse.json());
app.use("", auth);
app.use("", checkUser);
app.use("", chatapis);
app.use("", messagesroute);
app.use("/reports", reporting);
app.use("/vlogs", vlogscontent);
app.use("/notifying", notification);
app.use("/ai", ai);

app.get("/livinglife/living", (req, res) => {
  res.json(
    "One day you will leave this world behind so live a life that you will remember!!!!"
  );
});

let server = app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

const io = require("socket.io")(server, {
  pingtimeout: 600000,
  cors: {
    // Deployed: only CLIENT_URL. Local: any port, since Vite moves to 5174 when 5173 is busy
    origin: process.env.CLIENT_URL
      ? process.env.CLIENT_URL.replace(/\/+$/, "")
      : /^http:\/\/localhost:\d+$/,
  },
});

// The message routes use this to deliver new messages
app.set("io", io);

// Only signed-in users can connect, and each one only joins their own room
io.use((socket, next) => {
  jwt.verify(socket.handshake.auth?.token || "", process.env.jwt_secret, (err, payload) => {
    if (err) return next(new Error("Not Valid"));
    socket.data.userid = String(payload._id);
    next();
  });
});

io.on("connection", (socket) => {
  socket.join(socket.data.userid);

  socket.on("notifications", (notifications) => {
    return io.emit("report found", notifications);
    // var alluserss=notifications;
    // console.log(alluserss)
    // alluserss.forEach((items)=>{
    //   socket.in(items._id).emit("report found", notifications);
    // })
  //   users.find().then(result=>{
  //     result.map((items) => {
  //       if (items._id == notifications.user){
  //         console.log("Here is an "+items._id.toString())
  //         return;}
          
  //         console.log(items._id.toString())
  //         return socket.in(items._id.toString()).emit("report found", notifications);
  //   });
  //   })
  });

  

});