const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const users = require("../users");

const createUser = async (req, res) => {

    const { username, password } = req.body;

    const userExists = users.find(
        user => user.username === username
    );

    if(userExists){
        return res.status(400).json({
            message: "Usuario ya existe"
        });
    }

    const hashedPassword =
        await bcrypt.hash(password, 10);

    users.push({
        id: users.length + 1,
        username,
        password: hashedPassword
    });

    res.status(201).json({
        message: "Usuario creado"
    });
};

const login = async (req, res) => {

    const { username, password } = req.body;

    const user = users.find(
        user => user.username === username
    );

    if(!user){
        return res.status(401).json({
            message: "Usuario incorrecto"
        });
    }

    const validPassword =
        await bcrypt.compare(
            password,
            user.password
        );

    if(!validPassword){
        return res.status(401).json({
            message: "Contraseña incorrecta"
        });
    }

    const token = jwt.sign(
        {
            id: user.id,
            username: user.username
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "1h"
        }
    );

    res.json({
        token
    });
};

module.exports = {
    createUser,
    login
};