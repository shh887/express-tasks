import express from "express"
import { MongoClient, ObjectId } from "mongodb"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import multer from "multer"

const app = express()
app.use(express.json())


const client = new MongoClient("mongodb://127.0.0.1:27017")
await client.connect()
const db = client.db("taskDB")


const SECRET = "secret"

const upload = multer({ dest: "uploads/" })


function auth(req, res, next) {
  const token = req.headers.authorization
  if (!token) return res.json({ message: "No token" })

  try {
    jwt.verify(token, SECRET)
    next()
  } catch {
    res.json({ message: "Invalid token" })
  }
}


app.post("/register", async (req, res) => {
  const { email, password } = req.body

  const hash = await bcrypt.hash(password, 10)

  const result = await db.collection("admins").insertOne({
    email,
    password: hash
  })

  res.json(result)
})


app.post("/login", async (req, res) => {
  const { email, password } = req.body

  const admin = await db.collection("admins").findOne({ email })
  if (!admin) return res.json({ message: "Not found" })

  const ok = await bcrypt.compare(password, admin.password)
  if (!ok) return res.json({ message: "Wrong password" })

  const token = jwt.sign({ id: admin._id }, SECRET)

  res.json({ token })
})

app.post("/users", auth, upload.single("photo"), async (req, res) => {
  const user = {
    name: req.body.name,
    email: req.body.email,
    username: req.body.username,
    photo: req.file?.filename
  }

  const result = await db.collection("users").insertOne(user)
  res.json(result)
})


app.get("/users", auth, async (req, res) => {
  const users = await db.collection("users").find().toArray()
  res.json(users)
})

app.get("/users/:id", auth, async (req, res) => {
  const user = await db.collection("users").findOne({
    _id: new ObjectId(req.params.id)
  })
  res.json(user)
})

app.put("/users/:id", auth, async (req, res) => {
  const result = await db.collection("users").updateOne(
    { _id: new ObjectId(req.params.id) },
    { $set: req.body }
  )
  res.json(result)
})

app.delete("/users/:id", auth, async (req, res) => {
  const result = await db.collection("users").deleteOne({
    _id: new ObjectId(req.params.id)
  })
  res.json(result)
})

app.listen(3000, () => console.log("Running on 3000"))