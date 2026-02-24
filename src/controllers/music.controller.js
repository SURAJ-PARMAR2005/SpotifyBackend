const musicModel = require("../models/music.model");
const jwt = require("jsonwebtoken");
const {uploadFile} = require("../services/storage.service")
require("dotenv").config();
const albumModel = require("../models/album.model");

async function createMusic(req,res){
    const token = req.cookies.token;

    if(!token){
        return res.status(401).json({message:"unauthorised"});
    }
    try {
   const decoded =  jwt.verify(token,process.env.SECRET_KEY);
      if(decoded.role !== "artist"){
        return res.status(403).json({message:"you dont have the access to create an music"});
    }

   

    const {title} = req.body;
    const file = req.file;

    const result = await uploadFile(file.buffer.toString('base64'))

    const music  = await musicModel.create({
        uri:result.url,
        title,
        artist:decoded.id,
    })

    if(music){
        res.status(201).json({
            message:"music created successfully",
            music
        })
    }


     } catch (error) {
        console.log(error);
         return res.status(401).json({
            message:"unauthorised"
         })
    }
}

async function createAlbum(req,res){
    const token = req.cookies.token;
    if(!token){
        return res.status(401).json({message:"unauthorised"});
    }

    try {

        const decoded = jwt.verify(token,process.env.SECRET_KEY);

        if(decoded.role !== "artist"){
            return res.status(403).json({
                message:"You dont have access to create an album"
            })
        }

        //ab album create krr skte ho else mai
        const {title,musics} = req.body;

        const album = await albumModel.create({
            title,
            artist:decoded.id,
            music:musics,
        })
        res.status(201).json({
            message:"Album created successfully",
            album:{
                id:album._id,
                title:album.title,
                artist:album.artist,
                music:album.music,
            }
        })

        
    } catch (error) {
        console.log(error);
        return res.status(401).json({message:"Unauthorised"});
    }
}
module.exports = {createMusic,createAlbum}