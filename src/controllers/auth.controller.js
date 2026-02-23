const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const bcrypt = require("bcryptjs")

async function registerUser(req,res){
    const {username,email,password,role = "user"} = req.body;

    const isUserAlreadyExists = await userModel.findOne({
      $or:[
        {username:username},
        {email: email}
      ]
    })

    if(isUserAlreadyExists){
        return res.status(409).json({message: "User already exists"})
    }
    const hash = await bcrypt.hash(password,10);
    const user = await userModel.create({
        username,email,password:hash,role
    })

    const token = jwt.sign({
        id : user._id,
        role: user.role,
    },process.env.SECRET_KEY)

    res.cookie("token",token);

    res.status(201).json({
        message:"User registered successfully",
    })

    
}

async function loginUser(req,res){

    const {username,email,password} = req.body;

    const user = await userModel.findOne({
        $or:[
            {username},
            {email}
        ]
    })
     
    if(!user){
      return res.status(401).json({message:"Invalid credentials"});     
    }

    const isPasswordValid  = await bcrypt.compare(password,user.password);

    if(!isPasswordValid){
        return res.status(401).json({
            message:"Invalid credentials"
        })
    }

    const token  = jwt.sign({id:user._id,role:user.role},process.env.SECRET_KEY);
    res.cookie("token",token);

    res.status(200).json({
        message:"user logged in successfully",
        user:{
            id:user._id,
            username:user.username,
            email:user.email,
            role: user.role,
        }
    })

}


module.exports = {registerUser,loginUser}