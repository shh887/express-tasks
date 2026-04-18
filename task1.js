import express from "express"

const app = express()
app.use(express.json())


let users = []
let idCounter = 1


app.post("/users", (req, res) => {
  const { name, email, username } = req.body

  const user = {
    id: idCounter++,
    name,
    email,
    username
  }

  users.push(user)

  res.json(user)
})


app.get("/users", (req, res) => {
  res.json(users)
})


app.get("/users/:id", (req, res) => {
  const user = users.find(u => u.id == req.params.id)

  if (!user) return res.json({ message: "User not found" })

  res.json(user)
})


app.put("/users/:id", (req, res) => {
  const user = users.find(u => u.id == req.params.id)

  if (!user) return res.json({ message: "User not found" })

  const { name, email, username } = req.body

  if (name) user.name = name
  if (email) user.email = email
  if (username) user.username = username

  res.json(user)
})


app.delete("/users/:id", (req, res) => {
  const index = users.findIndex(u => u.id == req.params.id)

  if (index === -1) return res.json({ message: "User not found" })

  const deleted = users.splice(index, 1)

  res.json(deleted[0])
})


app.listen(3000, () => console.log("Server running on 3000"))