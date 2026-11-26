const express = require('express');
const cors = require('cors');
require('dotenv').config()
const app = express();
const mongodata = require("./config/db");
// models
const user = require('./models/User')
const post = require('./models/Post')
// routes
const authroutes = require('./routes/auth')
const postroutes = require('./routes/posts')

//connect to database
mongodata()

app.use(cors());
app.use(express.json());

app.use('/api/auth', authroutes)
app.use('/api/posts', postroutes)

app.get('/', (req, res) => {
    res.send('Hello world!');
});

app.get('/find', async(req, res)=> {
    const mydata = await user.find()
    res.send(mydata)
})

app.get('/finduser', async (req, res)=> {
    const myuser = await user.findOne({username: 'suraj'})
    res.send(myuser)
})

app.get('/delete', async(req,res)=> {
    const mydel = await user
    .findOneAndDelete({username: 'suraj'})
    res.send(mydel)
})

app.get('/deleteall', async(req,res)=> {
    await user.deleteMany({});
    await post.deleteMany({});
    res.send('all clear ✅')
});

const PORT = process.env.PORT || 5000; 
app.listen(PORT, () => {
    console.log("server is running on port" + PORT);
});
