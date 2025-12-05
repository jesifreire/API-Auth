require("dotenv").config();
const express=require("express");
const jwt=require("jsonwebtoken");
const bcrypt=require("bcryptjs");

const app=express();
app.use(express.json());

const users=[{id:1,email:"user@test.com",password:bcrypt.hashSync("123456",8)}];

app.post("/login",(req,res)=>{
 const {email,password}=req.body;
 const user=users.find(u=>u.email===email);
 if(!user) return res.status(404).json({error:"Usuário não encontrado"});
 if(!bcrypt.compareSync(password,user.password)) return res.status(401).json({error:"Senha incorreta"});
 const token=jwt.sign({id:user.id},process.env.JWT_SECRET,{expiresIn:"1h"});
 res.json({token});
});

function auth(req,res,next){
 const h=req.headers.authorization;
 if(!h) return res.status(401).json({error:"Token faltando"});
 const token=h.split(" ")[1];
 jwt.verify(token,process.env.JWT_SECRET,(err,dec)=>{
   if(err) return res.status(401).json({error:"Token inválido"});
   req.userId=dec.id; next();
 });
}

app.get("/protected",auth,(req,res)=>res.json({message:"Acesso autorizado",userId:req.userId}));

app.listen(process.env.PORT,()=>console.log("API rodando",process.env.PORT));