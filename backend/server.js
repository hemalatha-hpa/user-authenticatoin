import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import mysql from "mysql2";
import bcrypt from "bcrypt";
import nodemailer from "nodemailer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../newfront")));

// ✅ MySQL Connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "auth"
});

db.connect(err => {
  if(err) console.error("DB connection failed:", err);
  else console.log("✅ Connected to MySQL");
});

// In-memory OTP store (for demo)
const otpStore = {};

// -------------------- Routes --------------------

// Register
app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if(!name || !email || !password)
    return res.json({success:false, message:"All fields required"});

  const hashed = await bcrypt.hash(password, 10);

  db.query(
    "INSERT INTO users (name,email,password) VALUES (?,?,?)",
    [name,email,hashed],
    (err) => {
      if(err){
        console.error(err);
        return res.json({success:false,message:"Email already exists"});
      }
      res.json({success:true,message:"Registration successful", user:{name,email}});
    }
  );
});

// Login
app.post("/login", (req,res) => {
  const { email,password } = req.body;
  db.query("SELECT * FROM users WHERE email = ?", [email], async (err, results) => {
    if(err) return res.json({success:false, message:"Database error"});
    if(results.length === 0) return res.json({success:false, message:"User not found"});

    const user = results[0];
    const match = await bcrypt.compare(password, user.password);
    if(!match) return res.json({success:false, message:"Incorrect password"});

    res.json({success:true,message:"Login successful", user:{name:user.name,email:user.email}});
  });
});

// Forgot password: send OTP
app.post("/forgot-password", (req,res) => {
  const { email } = req.body;
  db.query("SELECT * FROM users WHERE email = ?", [email], (err, results) => {
    if(err) return res.json({success:false,message:"Database error"});
    if(results.length === 0) return res.json({success:false,message:"User not found"});

    const otp = Math.floor(100000 + Math.random()*900000); // 6-digit OTP
    otpStore[email] = otp;

    const transporter = nodemailer.createTransport({
      service:"gmail",
      auth:{
        user:"yourgmail@gmail.com",
        pass:"yourapppassword"
      }
    });

    const mailOptions = {
      from:"yourgmail@gmail.com",
      to: email,
      subject:"OTP for Password Reset",
      text:`Your OTP code is ${otp}`
    };

    transporter.sendMail(mailOptions,(err,info)=>{
      if(err){
        console.error(err);
        return res.json({success:false,message:"Failed to send email"});
      }
      res.json({success:true,message:"OTP sent to your email"});
    });
  });
});

// Verify OTP & reset password
app.post("/reset-password", async (req,res) => {
  const { email, otp, newPassword } = req.body;
  if(!otpStore[email] || otpStore[email] != otp)
    return res.json({success:false,message:"Invalid OTP"});

  const hashed = await bcrypt.hash(newPassword, 10);
  db.query("UPDATE users SET password = ? WHERE email = ?", [hashed,email], (err)=>{
    if(err) return res.json({success:false,message:"DB error"});
    delete otpStore[email]; // remove used OTP
    res.json({success:true,message:"Password reset successful"});
  });
});

// Serve dashboard
app.get("/dashboard.html",(req,res)=>{
  res.sendFile(path.join(__dirname,"../newfront/dashboard.html"));
});

// Fallback
app.get("*",(req,res)=>{
  res.sendFile(path.join(__dirname,"../newfront/index.html"));
});

const PORT = 5000;
app.listen(PORT,()=>console.log(`🚀 Server running at http://localhost:${PORT}`));