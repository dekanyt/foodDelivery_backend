// import userModel from '../model/userModel.js';
// import jwt from "jsonwebtoken";
// import bycrypt from "bcrypt";
// import validator from "validator";

// // login function

// const loginUser = async (req, res) => {
//   const { email, password } = req.body;

//   try {
//     const user = await userModel.findOne({ email });
//     if (!user) {
//       return res.json({ success: false, message: "User Dosen't Exist" });
//     }
//     const isMatch = await bycrypt.compare(password, user.password);
//     if (!isMatch) {
//       return req.json({ success: false, message: "Invalied Creds" });
//     }
//     const token = createToken(user._id);
//     res.json({ success: true, token });
//   } catch (error) {
//     console.log(error);
//     res.json({ success: false, message: "Error" });
//   }
// };

// // create a token

// const createToken = (id) => {
//   return jwt.sign({ id }, process.env.JWT_SECRET_KEY);
// };

// // register function

// const registerUser = async (req, res) => {
//   const { username, password, email } = req.body;

//   try {
//     const exist = await userModel.findOne({ email });
//     if (exist) {
//       return res.json({ success: false, message: "User Already Exist" });
//     }
//     if (!validator.isEmail(email)) {
//       return res.json({
//         success: false,
//         message: "Please Enter A Valid Email",
//       });
//     }
//     if (password.length < 8) {
//       res.json({ success: false, message: "Please Enter A Strong Password" });
//     }
//     // if everything works
//     const salt = await bycrypt.genSalt(10);
//     const hashedpassword = await bycrypt.hash(password, salt);

//     //new user
//     const newUser = new userModel({
//       userName: username,
//       email: email,
//       password: hashedpassword,
//     });

//     const user = await newUser.save();
//     const token = createToken(user._id);
//     res.json({ success: true, token });
//     //validation
//   } catch (error) {
//     console.log(error);
//     res.json({ success: false, message: "Error" });
//   }
// };


// export {loginUser, registerUser}



import userModel from "../model/UserModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import validator from "validator";

// Create JWT token
const createToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET_KEY, { expiresIn: "7d" });
};

// ------------------- LOGIN -------------------
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await userModel.findOne({ email });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User doesn't exist" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    const token = createToken(user._id);

    // 🔥 send token in cookie and response
    res
      .cookie("authToken", token, {
        httpOnly: true,
        secure: false, // set true if using HTTPS
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .json({
        success: true,
        message: "Login successful",
        token,
        user: {
          id: user._id,
          email: user.email,
          username: user.userName,
        },
      });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ------------------- REGISTER -------------------
const registerUser = async (req, res) => {
  const { username, password, email } = req.body;

  try {
    const exist = await userModel.findOne({ email });
    if (exist) {
      return res
        .status(400)
        .json({ success: false, message: "User already exists" });
    }

    if (!validator.isEmail(email)) {
      return res
        .status(400)
        .json({ success: false, message: "Please enter a valid email" });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new userModel({
      userName: username,
      email,
      password: hashedPassword,
    });

    const user = await newUser.save();
    const token = createToken(user._id);

    // 🔥 send token in cookie and response
    res
      .cookie("authToken", token, {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .json({
        success: true,
        message: "Registration successful",
        token,
        user: {
          id: user._id,
          email: user.email,
          username: user.userName,
        },
      });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export { loginUser, registerUser };
