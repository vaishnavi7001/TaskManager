const jwt = require("jsonwebtoken");
const User = require("../models/User");
const UserSession = require("../models/UserSession");

// middleware to protect routes

const protect = async (req, res, next) => {
    
    try{
        let token = req.headers.authorization;

        if(token && token.startsWith("Bearer")){
            token = token.split(" ")[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            const session = await UserSession.findById(decoded.sessionId)
            if (!session || session.archivedAt) {
                return res.status(401).json({ message: 'Session expired' })
            }

            req.user = await User.findById(decoded.id).select("-password");
            req.sessionId = decoded.sessionId;

            
            next();
        }else{
            res.status(401).json({message:"Not authorized, no token"});
        }
    }catch(error){
        res.status(401).json({message:"Token failed", error:error.message});
    }
};

//Middleware for admin-only
const adminOnly = (req, res, next) => {
    if(req.user && req.user.role === "admin"){
        next();
    }else{
        res.status(403).json({message: "access denied"});
    }
};



module.exports = {protect, adminOnly};