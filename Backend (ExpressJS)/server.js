const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const dotenv = require('dotenv');
const morgan = require('morgan');
const mongoose = require('mongoose');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const User = require('./models/User');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const cookie = require('cookie-parser');

const app = express();
dotenv.config();

async function connectDB() {
  try {
    await mongoose.connect(process.env.DB_CONNECT);
    console.log('✅ Connected to DB');
  } catch (err) {
    console.error('❌ Error connecting to DB:', err.message);
    process.exit(1); // stop the app if DB fails to connect
  }
}

connectDB()


const authRoute = require('./routes/authRoute');
const userRoute = require('./routes/userRoute');
const projectRoute = require('./routes/projectRoute');

app.use(bodyParser.json());
// app.use(cors({ origin: "https://mitch-projects-main-frontend.onrender.com", credentials: true }))
app.use(express.json());
app.use(session({
    secret: 'session-secret',
    resave: true,
    saveUninitialized: true
}));
app.use(cookie('session-secret'));

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy((username, password, done)=>{
    User.findOne({email: username}, (err, user)=>{
        if(err) throw err;
        if(!user){
            return done(null, false, {message: 'Email does not exist'});
        }
        bcrypt.compare(password, user.password, (err, result)=>{
            if(err) throw err;
            if(result){
                return done(null, user);
            }else{
                
                return done(null, false, {message: 'Wrong email or password'});
            }
        });
    });
}));



passport.serializeUser((user, cb) => {
    cb(null, user._id);
});

passport.deserializeUser((id, cb) => {
    User.findOne({ _id: id }, (err, user) => {
      cb(err, user);
    });
});

if(process.env.NODE_ENV = 'development'){
    // app.use(cors({origin: process.env.CLIENT_URL}));
    app.use(morgan('dev'));
}

app.use('/api', authRoute);
app.use('/api', userRoute);
app.use('/api', projectRoute);

app.get('/', (req, res)=>{
    res.send('Hello World');
})

app.use((req, res, next)=>{

})


const PORT = process.env.PORT || 5000;

app.listen(PORT, ()=>{
    console.log('Server running on https://still-brook-51810.herokuapp.com:'+ PORT);
});