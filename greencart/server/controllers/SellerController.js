import jwt from "jsonwebtoken";


const getCookieOptions = (includeMaxAge = true) => {
    const isProduction = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
    const options = {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "strict",
    };
    if (includeMaxAge) {
        options.maxAge = 7 * 24 * 60 * 60 * 1000;
    }
    return options;
};

//Login Seller : api/seller/login

export const sellerLogin = async (req, res) => {
    try{
        const {email,password} = req.body;
    
       if(password === process.env.SELLER_PASSWORD && email === process.env.SELLER_EMAIL){
         const token = jwt.sign({id:"", email}, process.env.JWT_SECRET,{expiresIn:"7d"} );
        
         res.cookie('sellerToken', token, getCookieOptions());
         return res.json({success:true, message:"Logged In"});
        }else{
        return res.json({success: false, message: "Invalid Credentials"});
    } 
      

} catch (error) {
    console.log(error.message);
    res.json({success: false, message: error.message});
}
}

// Seller Auth : /api/seller/is-auth
export const isSellerAuth = async (req, res) => {
    try {
        return res.json({success:true})

    } catch (error) {
        console.log(error);
        res.json({success: false, message: error.message});
    }
}

//Logout Seller : /api/seller/logout

export const sellerLogout = async (req, res) => {
    try {
        res.clearCookie('sellerToken', getCookieOptions(false));
        return res.json({success: true, message: "Logged Out"});
    } catch (error) {
        console.log(error);
        res.json({success: false, message: error.message});
    }
}

