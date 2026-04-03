import express from 'express'
import cors from 'cors'
import bcrypt from 'bcrypt'
import usermodel from './models/Usermodel.js'
import DBconnect from './Database/DB.js'
import jwt from 'jsonwebtoken'
import CookieParser from 'cookie-parser'
import Ticket from './/models/Ticket.js'

const saltRounds = 10
const port = 2005
// eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OWNmNjkyNzNhNTFlMWJiMTQ2NGMzYTkiLCJyb2xlIjoiYWRtaW4iLCJpYXQiOjE3NzUyMDA2NzV9.9iDzPq4myOzCd5OiJPyBMlNqYm5vCv0vHSguEgF6gwc
const app = express()
app.use(express.json())
app.use(cors())
app.use(CookieParser())

DBconnect()

const middleware = (req, res, next) => {
    const T = req.cookies.verify_token
    if (!T) return res.status(401).json({ message: "unauthorized user" });
    try {
        const decoded = jwt.verify(T, "key")
        req.user = decoded
    } catch (err) {
        console.log(err);
        return res.status(401).json({ message: "unauthorized user" })
    }
    next()
}

app.post("/signup", async (req, res) => {
    const { Email, Password } = req.body

    if (!Email || !Password) {
        return res.status(400).json({
            message: "fill in the details properly!"
        })
    }
    const user = await usermodel.findOne({ Email })
    if (user) {
        return res.status(404).json({
            message: "user already exists!"
        })
    }
    bcrypt.genSalt(saltRounds, function (err, salt) {
        if (err) return console.log("salt error")
        bcrypt.hash(Password, salt, async function (err, hash) {
            if (err) return console.log("hash error")
            const newuser = usermodel({ Email, Password: hash })
            await newuser.save()
        });
    });
    return res.status(200).json({
        message: "user created",
        flag: true
    })
})

app.post("/login", async (req, res) => {
    const { Email, Password } = req.body

    if (!Email || !Password) {
        return res.status(400).json({
            message: "fill in the details properly!"
        })
    }
    const user = await usermodel.findOne({ Email })
    if (!user) {
        return res.status(404).json({
            message: "no such user!"
        })
    }
    const hash = user.Password
    bcrypt.compare(Password, hash, function (err, result) {
        if (err) return console.log(err)

        const token = jwt.sign({ userId: user._id ,role:user.role}, "key")

        res.cookie("verify_token", token)
        res.json({
            message: "Logged in"
        });

    });
})

app.post("/tickets", middleware, async (req, res) => {
    const { title, description } = req.body

    if (!title || !description) {
        return res.status(400).json({
            message: "Title and description are required"
        })
    }

    try {
        let priority = "low"
        if (description.includes("urgent")) priority = "high"
        else if (description.includes("error")) priority = "medium"

        const ticket = new Ticket({
            userId: req.user.userId,
            title,
            description,
            priority
        })

        await ticket.save()

        res.status(201).json({
            message: "Ticket created successfully",
            ticket
        })

    } catch (err) {
        console.log(err)
        res.status(500).json({
            message: "Server error"
        })
    }
})

app.get("/tickets", middleware, async (req, res) => {
    try {
        const filter = {}

        // Role-based filtering
        if (req.user.role !== "admin") {
            filter.userId = req.user.userId
        }

        // Query filters
        const { status, priority, assignedTo } = req.query

        if (status) {
            filter.status = status
        }

        if (priority) {
            filter.priority = priority
        }

        if (assignedTo) {
            filter.assignedTo = assignedTo
        }
        const tickets = await Ticket.find(filter).sort({ createdAt: -1 })
        res.status(200).json({ tickets })
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "error fetching the ticket!"
        })
    }
})

app.get("/tickets/:id", middleware, async (req, res) => {
    const id = req.params.id
    if (!id) return res.status(401).json({ message: "enter proper id" })
    try {
        const ticket = await Ticket.findById(id)
        if (!ticket) {
            return res.status(404).json({ message: "no ticket found" })

        }
        else if (ticket.userId.toString() != req.user.userId) {
            return res.status(403).json({ message:"forbidden access" })
        }
        else{
            return res.status(200).json({ticket})
        }
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "internal server error" })
    }
})

// role check and update
app.put("/tickets/:id", middleware, async (req, res) => {
    const userrole = req.user.role

    if (userrole !== "admin") {
        return res.status(403).json({ message: "forbidden access" })
    }

    try {
        const ticketid = req.params.id

        const ticket = await Ticket.findById(ticketid)

        if (!ticket) {
            return res.status(404).json({ message: "no ticket found" })
        }

        const { status, priority } = req.body
        if (status) {
            ticket.status = status
        }
        if (priority) {
            ticket.priority = priority
        }

        await ticket.save()
        return res.status(200).json({
            message: "Ticket updated successfully",
            ticket
        })

    } catch (err) {
        console.log(err)
        return res.status(500).json({ message: "internal server error" })
    }
})

app.put("/tickets/:id/assign", middleware, async (req, res) => {
    const userRole = req.user.role
    if (userRole !== "admin") {
        return res.status(403).json({ message: "forbidden access" })
    }

    try {
        const ticketid = req.params.id
        const ticket = await Ticket.findById(ticketid)

        if (!ticket) {
            return res.status(404).json({ message: "ticket not found" })
        }
        const { assignedTo } = req.body
        if (!assignedTo) {
            return res.status(400).json({ message: "assignedTo is required" })
        }
        const adminuser = await usermodel.findById(assignedTo)
        if (!adminuser) {
            return res.status(404).json({ message: "no such user!" })
        }
        if (adminuser.role !== "admin") {
            return res.status(400).json({ message: "cannot assign to non-admin user" })
        }
        ticket.assignedTo = assignedTo
        await ticket.save()

        return res.status(200).json({
            message: "assigned admin successfully",
            ticket
        })

    } catch (err) {
        console.log(err)
        return res.status(500).json({ message: "internal server" })
    }
})

app.listen(port, () => {
    console.log(`port running on ${port}`)
})
